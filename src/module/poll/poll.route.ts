import { Router, type NextFunction, type Request } from "express";
import { Server } from "socket.io";
import crypto from "node:crypto";

import Poll from "./model.ts";
import { authMiddleware, type AuthRequest } from "../middleware/auth.middleware.ts";

interface PollRequest extends AuthRequest {
    body: {
        title: string;
        question: string;
        description?: string;
        visibility: "public" | "private";
        answers: { name: string }[];
        duration: string;
    };
}

interface LivePollData {
    answers: Array<{ name: string; votes: number }>;
    responseTotal: number;
    isActive: boolean;
    endDate: Date;
}

const BASE_URL = process.env.VITE_CLIENT_URL;

// Map to store live poll counts with poll ID as key
const livePolls = new Map<string, LivePollData>();

export function createRoutes(io: Server) {
    const route = Router();

    // Create Poll - Save to Database
    route.post("/polls", authMiddleware,  async (req: PollRequest, res) => {
        try {
            const { title, question, description, visibility, answers, duration } = req.body;
            const userId = req.userId;
    
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized",
                });
            }
    
            if (!title || !question || !answers || answers.length < 2) {
                return res.status(400).json({
                    success: false,
                    message: "Title, question, and at least 2 answers are required",
                });
            }
    
            const endDate = new Date(duration);
            if (isNaN(endDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid duration format",
                });
            }
    
            const pollData = {
                userId,
                title,
                question,
                description: description || "",
                visibility,
                endDate,
                isActive: true,
                responseTotal: 0,
                answers: answers.map((answer) => ({
                    name: answer.name,
                    votes: 0,
                })),
            };
    
            const newPoll = await Poll.create(pollData);
            await newPoll.save();
    
            // Initialize live poll data in map
            const pollId = newPoll._id.toString();
            livePolls.set(pollId, {
                answers: answers.map((answer) => ({
                    name: answer.name,
                    votes: 0,
                })),
                responseTotal: 0,
                isActive: true,
                endDate,
            });
    
            io.emit("newPoll", {
                ...newPoll.toObject(),
                id: pollId,
            });
    
            const timeUntilExpiry = endDate.getTime() - Date.now();
            if (timeUntilExpiry > 0) {
                setTimeout(async () => {
                    // Get final data from live map and update database
                    const livePollData = livePolls.get(pollId);
                    if (livePollData) {
                        await Poll.findByIdAndUpdate(pollId, {
                            isActive: false,
                            answers: livePollData.answers,
                            responseTotal: livePollData.responseTotal,
                        });
                        // Clean up map after DB update
                        livePolls.delete(pollId);
                    }
                    io.emit("pollClosed", { pollId });
                }, timeUntilExpiry);
            }
    
            res.json({
                success: true,
                pollId: newPoll._id.toString(),
                link: `${BASE_URL}/polldetails/${newPoll._id}`,
            });
        } catch (error) {
            console.error("Error creating poll:", error);
            res.status(500).json({
                success: false,
                message: "Failed to create poll",
            });
        }
    });

    route.get("/polldetails/:id", async (req: Request, res) => {
        try {
            const pollId = req.params.id;
            const pollData = await Poll.findById(pollId).populate("userId", "name email");

            if (!pollData) {
                return res.status(404).json({
                    success: false,
                    message: "Poll not found",
                });
            }

            const createdPollId = crypto.randomBytes(10).toString("hex");
            const createdURL = `${BASE_URL}/createdpoll/${pollId + createdPollId}`;

            res.json({
                success: true,
                poll: pollData,
                link: createdURL,
            });
        } catch (error) {
            console.error("Error fetching poll:", error);
            res.status(500).json({
                success: false,
                message: "Failed to fetch poll",
            });
        }
    });

    route.get("/createdpoll/:id", async (req: AuthRequest, res, next: NextFunction) => {
        try {
            const combinedId = req.params.id;
            const pollId = combinedId.slice(0, combinedId.length - 20);
            const pollData = await Poll.findById(pollId);

            if (!pollData) {
                return res.status(404).json({
                    success: false,
                    message: "Poll not found",
                });
            }

            if (pollData.visibility === "private") {
                authMiddleware(req, res, next);
            }

            res.json({
                success: true,
                poll: pollData,
                votes: pollData.answers.map((ans) => ans.votes),
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Failed to fetch poll",
            });
        }
    });

    io.on("connection", (socket) => {
        socket.on("vote", async (data: { pollId: string; answerIndex: number }) => {
            try {
                const { pollId, answerIndex } = data;

                const realPollId = pollId.slice(0, pollId.length - 20);
                let livePollData = livePolls.get(realPollId);

                if (!livePollData) {
                    const poll = await Poll.findById(realPollId);
                    if (!poll) {
                        socket.emit("error", { message: "Poll not found" });
                        return;
                    }

                    const value = poll.answers.map(ans => console.log(ans));
                    console.log("value: ", value);
                    
                    livePollData = {
                        answers: poll.answers.map((ans) => ({ ...ans.toObject() || ans })),
                        responseTotal: poll.responseTotal,
                        isActive: poll.isActive,
                        endDate: poll.endDate,
                    };
                    livePolls.set(realPollId, livePollData);
                }

                if (!livePollData.isActive || new Date() > livePollData.endDate) {
                    livePollData.isActive = false;

                    await Poll.findByIdAndUpdate(realPollId, {
                        isActive: false,
                        answers: livePollData.answers,
                        responseTotal: livePollData.responseTotal,
                    });
                    livePolls.delete(realPollId);

                    socket.emit("error", { message: "Poll has ended" });
                    io.emit("pollClosed", { pollId: realPollId });
                    return;
                }

                if (livePollData.answers[answerIndex]) {
                    livePollData.answers[answerIndex].votes++;
                    livePollData.responseTotal++;

                    io.emit("voteUpdate", {
                        pollId: realPollId,
                        votes: livePollData.answers.map((ans) => ans.votes),
                        responseTotal: livePollData.responseTotal,
                    });
                }
            }
            catch (error) {
                console.error("Error recording vote:", error);
                socket.emit("error", {
                    message: "Failed to record vote",
                });
            }
        });
    });

    return route;
}
