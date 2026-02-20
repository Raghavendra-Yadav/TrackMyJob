import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Resume, JobApplication } from "@/lib/models";
import { calculateMatchScore } from "@/lib/utils/matching";

export async function GET(
    _req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const sessionResponse = await getSession();
        if (!sessionResponse?.session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        await connectDB();

        // Get the resume
        const resume = await Resume.findOne({ _id: id, userId: sessionResponse.user.id });
        if (!resume) {
            return NextResponse.json({ error: "Resume not found" }, { status: 404 });
        }

        // Get all user jobs
        const jobs = await JobApplication.find({ userId: sessionResponse.user.id });

        // Calculate matches
        const matches = jobs.map((job) => {
            const jobText = `${job.position} ${job.company} ${job.description || ""} ${job.tags?.join(" ") || ""
                } ${job.notes || ""}`;

            const score = calculateMatchScore(resume.extractedText, jobText);

            return {
                jobId: job._id.toString(),
                company: job.company,
                position: job.position,
                score,
                tags: job.tags || [],
                job,
            };
        });

        // Sort by descending score
        matches.sort((a, b) => b.score - a.score);

        return NextResponse.json({ matches });

    } catch (error) {
        console.error("Match error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
