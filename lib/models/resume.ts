import mongoose, { Schema, Document } from "mongoose";

export interface IResume extends Document {
    userId: string;
    fileName: string;
    fileData: string; // Base64 encoded PDF
    contentType: string;
    extractedText: string;
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
}

const ResumeSchema = new Schema<IResume>(
    {
        userId: {
            type: String,
            required: true,
            index: true,
        },
        fileName: {
            type: String,
            required: true,
        },
        fileData: {
            type: String,
            required: true,
        },
        contentType: {
            type: String,
            required: true,
            default: "application/pdf",
        },
        extractedText: {
            type: String,
            required: true,
        },
        tags: [
            {
                type: String,
            },
        ],
    },
    {
        timestamps: true,
    }
);

export default mongoose.models.Resume || mongoose.model<IResume>("Resume", ResumeSchema);
