import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Board } from "@/lib/models";
import { initializeUserBoard } from "@/lib/init-user-board";
import { redirect } from "next/navigation";
import KanbanBoard from "@/components/kanban-board";
import { Suspense } from "react";

async function getBoard(userId: string) {
  await connectDB();

  let boardDoc = await Board.findOne({
    userId: userId,
    name: "Job Hunt",
  }).populate({
    path: "columns",
    populate: {
      path: "jobApplications",
    },
  });

  if (!boardDoc) {
    await initializeUserBoard(userId);
    boardDoc = await Board.findOne({ userId, name: "Job Hunt" }).populate({
      path: "columns",
      populate: { path: "jobApplications" },
    });
  }

  return JSON.parse(JSON.stringify(boardDoc));
}

async function DashboardPage() {
  const session = await getSession();
  const board = await getBoard(session?.user.id ?? "");

  if (!session?.user) {
    redirect("/sign-in");
  }

  const firstName = session.user.name?.split(" ")[0] || "User";

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            Welcome Back, {firstName}! 👋
          </h1>
          <p className="text-muted-foreground mt-2">Manage your job applications</p>
        </div>
        <KanbanBoard board={board} userId={session.user.id} />
      </div>
    </div>
  );
}

export default async function Dashboard() {
  return (
    <Suspense fallback={<p className="text-foreground">Loading...</p>}>
      <DashboardPage />
    </Suspense>
  );
}
