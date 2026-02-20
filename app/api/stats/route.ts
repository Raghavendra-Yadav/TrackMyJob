
import { auth } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { JobApplication, Column } from "@/lib/models";
import { NextResponse, type NextRequest } from "next/server";
import { ObjectId } from "mongodb";

export async function GET(req: NextRequest) {
    try {
        const session = await auth.api.getSession({
            headers: req.headers,
        });

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const mongoose = await connectDB();
        const db = mongoose.connection.db;

        // 1. Get User for Daily Goal
        let user = null;
        const collections = ["user", "users"];

        if (db) {
            for (const collectionName of collections) {
                // Try string ID
                user = await db.collection(collectionName).findOne({ id: session.user.id });
                if (user) break;

                // Try _id string
                user = await db.collection(collectionName).findOne({ _id: session.user.id } as any);
                if (user) break;

                // Try ObjectId
                try {
                    const objId = new ObjectId(session.user.id);
                    user = await db.collection(collectionName).findOne({ _id: objId });
                    if (user) break;
                } catch (e) {
                    // ignore
                }
            }
        }

        const dailyGoal = user?.dailyGoal || 5; // Default to 5 if not set

        // 2. Get all job applications for the user
        // We select specific fields to minimize data transfer
        const jobs = await JobApplication.find({ userId: session.user.id })
            .select("createdAt appliedDate status company position columnId")
            .lean();

        // 3. Get columns to map columnId to status names
        let columnMap: Record<string, string> = {};
        if (jobs.length > 0) {
            const columns = await Column.find({ boardId: jobs[0].boardId }).lean();
            if (columns) {
                columns.forEach((col: any) => {
                    columnMap[col._id.toString()] = col.name;
                });
            }
        }

        // 4. Process data for Calendar View & Streaks
        // Format: { "YYYY-MM-DD": count }
        const calendarData: Record<string, number> = {};
        const statusDistribution: Record<string, number> = {};

        jobs.forEach((job: any) => {
            // Calendar Data
            const dateToUse = job.appliedDate || job.createdAt;
            if (dateToUse) {
                const dateObj = new Date(dateToUse);
                const year = dateObj.getFullYear();
                const month = String(dateObj.getMonth() + 1).padStart(2, '0');
                const day = String(dateObj.getDate()).padStart(2, '0');
                const dateKey = `${year}-${month}-${day}`; // YYYY-MM-DD

                calendarData[dateKey] = (calendarData[dateKey] || 0) + 1;
            }

            // Status Data
            let statusName = "Unknown";
            if (job.columnId && columnMap[job.columnId.toString()]) {
                statusName = columnMap[job.columnId.toString()];
            } else if (job.status) {
                statusName = job.status;
            }
            statusDistribution[statusName] = (statusDistribution[statusName] || 0) + 1;
        });

        // 5. Calculate Streaks
        // Sort dates
        const sortedDates = Object.keys(calendarData).sort();

        // Convert to Set for easy lookup
        const activeDays = new Set(sortedDates);

        let currentStreak = 0;

        // Check usage from today backwards
        const today = new Date();
        let checkDate = new Date(today);

        // Loop backwards to find streak
        while (true) {
            const year = checkDate.getFullYear();
            const month = String(checkDate.getMonth() + 1).padStart(2, '0');
            const day = String(checkDate.getDate()).padStart(2, '0');
            const dateKey = `${year}-${month}-${day}`;

            if (activeDays.has(dateKey)) {
                currentStreak++;
                checkDate.setDate(checkDate.getDate() - 1); // Go to previous day
            } else {
                const todayStr = new Date().toISOString().split("T")[0];
                // If today is empty but checkDate is today, check yesterday
                if (dateKey === todayStr && currentStreak === 0) {
                    // Skip today if empty and check yesterday.
                    checkDate.setDate(checkDate.getDate() - 1);
                    continue;
                } else {
                    break;
                }
            }
        }

        // Longest Streak Calculation
        let longestStreak = 0;
        let tempStreak = 0;
        if (sortedDates.length > 0) {
            // Iterate through sorted dates
            let prevDate: Date | null = null;

            sortedDates.forEach(dateStr => {
                const currentDate = new Date(dateStr);
                if (!prevDate) {
                    tempStreak = 1;
                } else {
                    const diffTime = Math.abs(currentDate.getTime() - prevDate.getTime());
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                    if (diffDays === 1) {
                        tempStreak++;
                    } else if (diffDays > 1) {
                        tempStreak = 1;
                    }
                }
                if (tempStreak > longestStreak) longestStreak = tempStreak;
                prevDate = currentDate;
            });
        }

        // 6. Calculate Aggregates
        const totalApplications = jobs.length;
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const todayKey = `${year}-${month}-${day}`;

        const applicationsToday = calendarData[todayKey] || 0;

        return NextResponse.json({
            totalApplications,
            applicationsToday,
            calendarData,
            statusDistribution,
            dailyGoal,
            currentStreak,
            longestStreak,
            jobs: jobs.slice(0, 5)
        });

    } catch (error) {
        console.error("Error fetching stats:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
