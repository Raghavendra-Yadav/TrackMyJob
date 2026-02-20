
import { auth } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

export async function POST(req: Request) {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { goal } = await req.json();

        if (typeof goal !== "number" || goal < 1) {
            return NextResponse.json(
                { error: "Goal must be a positive number" },
                { status: 400 }
            );
        }

        const mongoose = await connectDB();
        const db = mongoose.connection.db;

        if (!db) {
            return NextResponse.json({ error: "Database connection failed" }, { status: 500 });
        }

        console.log("Updating daily goal to:", goal, "for user:", session.user.id);

        // Robust update logic trying multiple ID formats & collections
        const collections = ["user", "users"];
        let updated = false;

        for (const collectionName of collections) {
            // Try string ID
            let result = await db.collection(collectionName).updateOne(
                { id: session.user.id },
                { $set: { dailyGoal: goal, updatedAt: new Date() } }
            );

            if (result.matchedCount > 0) {
                updated = true;
                break;
            }

            // Try _id string
            result = await db.collection(collectionName).updateOne(
                { _id: session.user.id } as any,
                { $set: { dailyGoal: goal, updatedAt: new Date() } }
            );

            if (result.matchedCount > 0) {
                updated = true;
                break;
            }

            // Try ObjectId (if ID looks like one)
            try {
                const objId = new ObjectId(session.user.id);
                result = await db.collection(collectionName).updateOne(
                    { _id: objId },
                    { $set: { dailyGoal: goal, updatedAt: new Date() } }
                );

                if (result.matchedCount > 0) {
                    updated = true;
                    break;
                }
            } catch (e) {
                // ignore invalid objectId
            }
        }

        if (!updated) {
            console.error("Failed to update daily goal: User not found in 'user' or 'users' collection with any ID format.");
            const allCollections = await db.listCollections().toArray();
            console.log("Available collections:", allCollections.map(c => c.name));
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, dailyGoal: goal });
    } catch (error) {
        console.error("Error updating daily goal:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
