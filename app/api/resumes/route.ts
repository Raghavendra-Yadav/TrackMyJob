import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Resume } from "@/lib/models";

export async function POST(req: Request) {
    try {
        const sessionResponse = await getSession();
        if (!sessionResponse?.session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const formData = await req.formData();
        const file = formData.get("file") as File;
        const tagsStr = formData.get("tags") as string;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        if (file.type !== "application/pdf") {
            return NextResponse.json({ error: "Only PDF files are supported" }, { status: 400 });
        }

        if (file.size > 5 * 1024 * 1024) {
            return NextResponse.json({ error: "File exceeds 5MB limit" }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());

        let extractedText = "";
        try {
            const pdfParse = require("pdf-parse");
            const parsed = await pdfParse(buffer);
            extractedText = parsed.text;
        } catch (e) {
            console.error("PDF parse error:", e);
            return NextResponse.json({ error: "Failed to parse PDF content" }, { status: 400 });
        }

        await connectDB();

        const tags = tagsStr ? JSON.parse(tagsStr) : [];

        const resume = await Resume.create({
            userId: sessionResponse.user.id,
            fileName: file.name,
            fileData: buffer.toString("base64"),
            contentType: file.type || "application/pdf",
            extractedText,
            tags,
        });

        return NextResponse.json({ resume }, { status: 201 });
    } catch (error) {
        console.error("Upload error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function GET(_req: Request) {
    try {
        const sessionResponse = await getSession();
        if (!sessionResponse?.session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();

        const resumes = await Resume.find({ userId: sessionResponse.user.id })
            .select("-fileData -extractedText")
            .sort({ createdAt: -1 });

        return NextResponse.json({ resumes });
    } catch (error) {
        console.error("Fetch error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
