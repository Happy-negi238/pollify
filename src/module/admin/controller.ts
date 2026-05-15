import { type Request, type Response } from "express";
import jwt from "jsonwebtoken"
import { OAuth2Client } from "google-auth-library";
import User from "./model.ts";

const client = new OAuth2Client(process.env.VITE_GOOGLE_CLIENT_ID);
const JWT_SECRET = process.env.JWT_SECRET || "polling_app";

const generateToken = (userId: string) => {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
};


export const googleAuth = async (req: Request, res: Response) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                success: false,
                message: "Credential missing",
            });
        }

        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.VITE_GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        if (!payload) {
            return res.status(400).json({
                success: false,
                message: "Invalid Google token",
            });
        }

        const { email, name, sub } = payload;
        const googleId = sub;

        let user = await User.findOne({
            email: email,
        });

        if (!user) {
            user = await User.create({
                name: name || "Google User",
                email: email || "",
                googleId: googleId,
                refreshToken: "",
            });

        } else if (!user.googleId) {
            user.googleId = googleId;
            await user.save();
        }

        const authToken = generateToken(
            user._id.toString()
        );

        return res.status(200).json({
            success: true,
            message: "Authenticated successfully",
            token: authToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        });

    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: "Google authentication failed",
        });
    }
}
