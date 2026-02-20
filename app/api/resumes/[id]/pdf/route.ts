import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Resume } from "@/lib/models";

export async function GET(
    _req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const sessionResponse = await getSession();
        if (!sessionResponse?.session) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const { id } = await params;

        await connectDB();
        const resume = await Resume.findOne({ _id: id, userId: sessionResponse.user.id });

        if (!resume) {
            return new NextResponse("Not found", { status: 404 });
        }

        // The fileData is a base64 string
        const buffer = Buffer.from(resume.fileData, "base64");

        return new NextResponse(buffer, {
            status: 200,
            headers: {
                "Content-Type": resume.contentType || "application/pdf",
                "Content-Disposition": `inline; filename="${resume.fileName}"`,
                "Content-Length": buffer.length.toString(),
            },
        });
    } catch (error) {
        console.error("PDF Fetch error:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
