import mongoose, { Document, Types } from "mongoose";
import user from "../admin/model.ts"

interface IAnswer {
  name: string;
  votes: number;
}

interface IPoll extends Document {
  userId: Types.ObjectId;
  title: string;
  question: string;
  description?: string;
  visibility: "public" | "private";
  responseTotal: number;
  answers: IAnswer[];
  endDate: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const answerSchema = new mongoose.Schema<IAnswer>({
    name: {
        type: String,
        required: true,
    },

    votes: {
        type: Number,
        default: 0,
    },
});

const pollSchema = new mongoose.Schema<IPoll>(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: user,
            required: true,
        },
        title: {
            type: String,
            trim: true,
            required: true,
            minLength: 4,
            maxLength: 50
        },
        question: {
            type: String,
            required: true,
            trim: true,
            minLength: 4,
            maxLength: 100
        },
        description: {
            type: String,
            trim: true,
            default: "",
            maxLength: 100,
        },
        visibility: {
            type: String,
            enum: ["public", "private"],
            default: "public",
        },
        responseTotal: {
            type: Number,
            required: true,
        },
        answers: [answerSchema],
        endDate: {
            type: Date,
            required: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        }
    }, {
    timestamps: true
})

export default mongoose.model("Poll", pollSchema);
