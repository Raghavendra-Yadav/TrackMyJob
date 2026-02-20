"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, FileText, Send, XCircle, Flame, Target, Trophy } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";

interface StatsData {
    totalApplications: number;
    applicationsToday: number;
    dailyGoal: number;
    currentStreak: number;
    longestStreak: number;
    calendarData: Record<string, number>;
    statusDistribution: Record<string, number>;
    jobs: any[];
}

export default function ReportsPage() {
    const [stats, setStats] = useState<StatsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [editingGoal, setEditingGoal] = useState(false);
    const [newGoal, setNewGoal] = useState("5");

    useEffect(() => {
        fetchStats();
    }, []);

    async function fetchStats() {
        try {
            const res = await fetch("/api/stats", { cache: "no-store" });
            if (res.ok) {
                const data = await res.json();
                setStats(data);
                setNewGoal(data.dailyGoal ? data.dailyGoal.toString() : "5");
            }
        } catch (error) {
            console.error("Failed to fetch stats:", error);
        } finally {
            setLoading(false);
        }
    }

    const updateGoal = async () => {
        try {
            const goal = parseInt(newGoal);
            if (isNaN(goal) || goal < 1) return;

            const res = await fetch("/api/user/goal", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ goal })
            });

            if (res.ok) {
                setEditingGoal(false);
                toast.success("Daily goal updated!");
                fetchStats();
            } else {
                toast.error("Failed to update goal.");
            }
        } catch (error) {
            toast.error("Something went wrong!");
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
                Loading stats...
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
                Failed to load stats.
            </div>
        );
    }

    // Calculate goal progress
    const goalProgress = Math.min((stats.applicationsToday / stats.dailyGoal) * 100, 100);

    // --- Helpers for Calendar ---
    const calendarWeeks = [];
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 365);
    while (startDate.getDay() !== 0) {
        startDate.setDate(startDate.getDate() - 1);
    }

    let currentDate = new Date(startDate);
    while (currentDate <= endDate) {
        const week = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(currentDate);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const dateKey = `${year}-${month}-${day}`;

            week.push({
                date: d,
                dateKey,
                count: stats.calendarData[dateKey] || 0
            });
            currentDate.setDate(currentDate.getDate() + 1);
        }
        calendarWeeks.push(week);
    }
    const maxCount = Math.max(...Object.values(stats.calendarData), 1);
    const getColor = (count: number) => {
        if (count === 0) return "bg-secondary";
        const intensity = count / maxCount;
        // Using green scale compatible with both themes, or could use primary.
        // Let's use primary with different opacities or shades.
        // Or keep specific greens but make sure they look good.
        // For simplicity and aesthetic, green is standard for contribution graphs.
        if (intensity < 0.25) return "bg-emerald-900/30 dark:bg-emerald-900";
        if (intensity < 0.50) return "bg-emerald-700/50 dark:bg-emerald-700";
        if (intensity < 0.75) return "bg-emerald-600 dark:bg-emerald-600";
        return "bg-emerald-500 dark:bg-emerald-500";
    };

    return (
        <div className="min-h-screen bg-background p-8 text-foreground">
            <div className="mx-auto max-w-6xl space-y-8">
                <h1 className="text-3xl font-bold text-foreground">Your Stats</h1>

                {/* Top Section: Goal & Streaks */}
                <div className="grid gap-4 md:grid-cols-2">
                    {/* Daily Goal Card */}
                    <Card className="bg-card border-border">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Daily Application Goal</CardTitle>
                            <Dialog open={editingGoal} onOpenChange={setEditingGoal}>
                                <DialogTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-6 text-xs text-primary hover:text-primary/80">
                                        Edit Goal
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Set Daily Goal</DialogTitle>
                                        <DialogDescription>How many jobs do you want to apply for each day?</DialogDescription>
                                    </DialogHeader>
                                    <div className="py-4">
                                        <Input
                                            type="number"
                                            value={newGoal}
                                            onChange={(e) => setNewGoal(e.target.value)}
                                        />
                                    </div>
                                    <DialogFooter>
                                        <Button variant="ghost" onClick={() => setEditingGoal(false)}>Cancel</Button>
                                        <Button onClick={updateGoal}>Save</Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-end justify-between mb-2">
                                <div className="text-2xl font-bold text-foreground">
                                    {stats.applicationsToday} <span className="text-lg text-muted-foreground font-normal">/ {stats.dailyGoal}</span>
                                </div>
                                <Target className="h-5 w-5 text-primary" />
                            </div>
                            <Progress value={goalProgress} className="h-2 bg-secondary" indicatorClassName="bg-primary" />
                            <p className="mt-2 text-xs text-muted-foreground">
                                {stats.applicationsToday >= stats.dailyGoal
                                    ? "Goal reached! 🎉 Great job!"
                                    : `${stats.dailyGoal - stats.applicationsToday} more to reach your goal`}
                            </p>
                        </CardContent>
                    </Card>

                    {/* Streaks Card */}
                    <Card className="bg-card border-border">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Current Streak</CardTitle>
                            <Flame className={`h-5 w-5 ${stats.currentStreak > 0 ? "text-orange-500 animate-pulse" : "text-muted-foreground"}`} />
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-4">
                                <div>
                                    <div className="text-3xl font-bold text-foreground flex items-baseline gap-1">
                                        {stats.currentStreak} <span className="text-sm font-normal text-muted-foreground">days</span>
                                    </div>
                                    <p className="text-xs text-muted-foreground">apply daily to keep the fire burning!</p>
                                </div>
                                <div className="h-10 w-[1px] bg-border mx-4"></div>
                                <div>
                                    <div className="text-xl font-bold text-foreground/80 flex items-baseline gap-1">
                                        {stats.longestStreak} <span className="text-xs font-normal text-muted-foreground">days</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                        <Trophy className="h-3 w-3 text-yellow-500" />
                                        Longest all-time
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>


                {/* KPI Cards */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card className="bg-card border-border">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Total Applications</CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">{stats.totalApplications}</div>
                        </CardContent>
                    </Card>

                    <Card className="bg-card border-border">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Applied</CardTitle>
                            <Send className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">{stats.statusDistribution["Applied"] || 0}</div>
                        </CardContent>
                    </Card>

                    <Card className="bg-card border-border">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Interviews</CardTitle>
                            <CheckCircle2 className="h-4 w-4 text-yellow-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">{stats.statusDistribution["Interviewing"] || 0}</div>
                        </CardContent>
                    </Card>

                    <Card className="bg-card border-border">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Rejections</CardTitle>
                            <XCircle className="h-4 w-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">{stats.statusDistribution["Rejected"] || 0}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Calendar View */}
                <div className="rounded-xl border border-border bg-card p-6">
                    <h2 className="mb-4 text-xl font-semibold text-foreground">Activity Heatmap</h2>
                    <div className="overflow-x-auto pb-2">
                        <div className="flex gap-1" style={{ minWidth: "max-content" }}>
                            {calendarWeeks.map((week, weekIndex) => (
                                <div key={weekIndex} className="flex flex-col gap-1">
                                    {week.map((day) => (
                                        <div
                                            key={day.dateKey}
                                            className={`h-3 w-3 rounded-sm ${getColor(day.count)}`}
                                            title={`${day.count} applications on ${day.date.toDateString()}`}
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="mt-4 flex items-center justify-end gap-2 text-xs text-muted-foreground">
                        <span>Less</span>
                        <div className="h-3 w-3 rounded-sm bg-secondary" />
                        <div className="h-3 w-3 rounded-sm bg-emerald-900/30 dark:bg-emerald-900" />
                        <div className="h-3 w-3 rounded-sm bg-emerald-600 dark:bg-emerald-600" />
                        <div className="h-3 w-3 rounded-sm bg-emerald-500 dark:bg-emerald-500" />
                        <span>More</span>
                    </div>
                </div>

                {/* Status Breakdown */}
                <div className="rounded-xl border border-border bg-card p-6">
                    <h2 className="mb-4 text-xl font-semibold text-foreground">Status Breakdown</h2>
                    <div className="space-y-4">
                        {Object.entries(stats.statusDistribution).map(([status, count]) => (
                            <div key={status} className="flex items-center justify-between w-full">
                                <div className="w-32 text-sm text-foreground/80 font-medium">{status}</div>
                                <div className="flex-1 px-4">
                                    <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                                        <div
                                            className="h-full bg-primary rounded-full transition-all duration-300 ease-in-out"
                                            style={{ width: `${(count / stats.totalApplications) * 100}%` }}
                                        />
                                    </div>
                                </div>
                                <div className="w-12 text-sm text-muted-foreground text-right">{count}</div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}
