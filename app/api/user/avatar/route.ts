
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
            console.log("Avatar upload failed: Unauthorized");
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const formData = await req.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        if (file.size > 2 * 1024 * 1024) {
            return NextResponse.json(
                { error: "File size too large (max 2MB)" },
                { status: 400 }
            );
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const base64Image = `data:${file.type};base64,${buffer.toString("base64")}`;

        const mongoose = await connectDB();
        const db = mongoose.connection.db;

        if (!db) {
            console.log("Avatar upload failed: Database connection failed");
            return NextResponse.json({ error: "Database connection failed" }, { status: 500 });
        }

        console.log("Updating avatar for user:", session.user.id);
        console.log("Session user object:", JSON.stringify(session.user));

        // Try multiple collection names and ID formats
        const collections = ["user", "users"];
        let updated = false;

        for (const collectionName of collections) {
            // Try string ID
            let result = await db.collection(collectionName).updateOne(
                { id: session.user.id },
                { $set: { image: base64Image, updatedAt: new Date() } }
            );

            console.log(`Collection ${collectionName}, query {id: '${session.user.id}'}: matched ${result.matchedCount}, modified ${result.modifiedCount}`);

            if (result.matchedCount > 0) {
                updated = true;
                break;
            }

            // Try _id string
            result = await db.collection(collectionName).updateOne(
                { _id: session.user.id } as any,
                { $set: { image: base64Image, updatedAt: new Date() } }
            );
            console.log(`Collection ${collectionName}, query {_id: '${session.user.id}'}: matched ${result.matchedCount}, modified ${result.modifiedCount}`);

            if (result.matchedCount > 0) {
                updated = true;
                break;
            }

            // Try ObjectId if possible (though better-auth usually uses strings)
            try {
                const objId = new ObjectId(session.user.id);
                result = await db.collection(collectionName).updateOne(
                    { _id: objId },
                    { $set: { image: base64Image, updatedAt: new Date() } }
                );
                console.log(`Collection ${collectionName}, query {_id: ObjectId('${session.user.id}')}: matched ${result.matchedCount}, modified ${result.modifiedCount}`);

                if (result.matchedCount > 0) {
                    updated = true;
                    break;
                }
            } catch (e) {
                // ignore invalid objectId
            }
        }

        if (!updated) {
            console.error("Failed to update user avatar: User not found in 'user' or 'users' collection with any ID format.");
            const allCollections = await db.listCollections().toArray();
            console.log("Available collections:", allCollections.map(c => c.name));
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, image: base64Image });
    } catch (error) {
        console.error("Error uploading avatar:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
