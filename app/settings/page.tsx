"use client";

import { useSession } from "@/lib/auth/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChangeAvatarDialog } from "@/components/change-avatar-dialog";
import { Trash2, Upload, User, Shield, Target } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
export default function SettingsPage() {
    const { data: session } = useSession();
    const [userName, setUserName] = useState("");
    const [dailyGoal, setDailyGoal] = useState("5");
    const [savingGoal, setSavingGoal] = useState(false);
    const [isAvatarDialogOpen, setIsAvatarDialogOpen] = useState(false);
    const router = useRouter();

    // Initialize state from session
    useEffect(() => {
        if (session?.user?.name) {
            setUserName(session.user.name);
        }
    }, [session]);

    // Fetch daily goal
    useEffect(() => {
        async function fetchStats() {
            try {
                const res = await fetch("/api/stats", { cache: 'no-store' });
                if (res.ok) {
                    const data = await res.json();
                    if (data.dailyGoal) setDailyGoal(data.dailyGoal.toString());
                }
            } catch (error) {
                console.error("Failed to fetch settings", error);
            }
        }
        fetchStats();
    }, []);

    async function updateDailyGoal() {
        setSavingGoal(true);
        try {
            const res = await fetch("/api/user/goal", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ dailyGoal: parseInt(dailyGoal) }),
            });
            if (res.ok) {
                toast.success("Daily goal updated!");
            } else {
                toast.error("Failed to update daily goal.");
            }
        } catch (e) {
            toast.error("Something went wrong!");
        } finally {
            setSavingGoal(false);
        }
    }

    if (!session?.user) {
        return <div className="p-8 text-foreground">Loading...</div>;
    }

    return (
        <div className="container mx-auto max-w-4xl p-6 space-y-8 min-h-screen pb-20">

            <div className="space-y-2">
                <h1 className="text-3xl font-bold text-foreground tracking-tight">Settings</h1>
                <p className="text-muted-foreground">Manage your account preferences and application settings.</p>
            </div>

            <div className="grid gap-6">

                {/* Profile Section */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-foreground">
                            <User className="h-5 w-5 text-teal-500" />
                            Profile Information
                        </CardTitle>
                        <CardDescription className="text-muted-foreground">
                            Update your personal details and public profile.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex flex-col sm:flex-row items-center gap-6">
                            <div className="relative group">
                                <Avatar className="h-24 w-24 border-2 border-border">
                                    <AvatarImage src={session.user.image || ""} className="object-cover" />
                                    <AvatarFallback className="text-2xl bg-gradient-to-br from-teal-500 to-purple-500 text-white">
                                        {session.user.name?.[0]?.toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div
                                    onClick={() => setIsAvatarDialogOpen(true)}
                                    className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                >
                                    <Upload className="h-6 w-6 text-white" />
                                </div>
                                <ChangeAvatarDialog open={isAvatarDialogOpen} onOpenChange={setIsAvatarDialogOpen} />
                            </div>

                            <div className="flex-1 space-y-4 w-full">
                                <div className="grid gap-2">
                                    <Label className="text-muted-foreground">Display Name</Label>
                                    <Input
                                        value={userName}
                                        onChange={(e) => setUserName(e.target.value)}
                                        className="bg-background border-border text-foreground"
                                        readOnly // For now read-only as better-auth update might need specific flow
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Contact support to change your display name.
                                    </p>
                                </div>
                                <div className="grid gap-2">
                                    <Label className="text-muted-foreground">Email Address</Label>
                                    <Input
                                        value={session.user.email}
                                        disabled
                                        className="bg-background border-border text-muted-foreground cursor-not-allowed"
                                    />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Goals Section */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-foreground">
                            <Target className="h-5 w-5 text-purple-500" />
                            Application Goals
                        </CardTitle>
                        <CardDescription className="text-muted-foreground">
                            Set your targets to stay motivated.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-2 max-w-sm">
                            <Label className="text-muted-foreground">Daily Application Target</Label>
                            <div className="flex gap-4">
                                <Input
                                    type="number"
                                    min="1"
                                    value={dailyGoal}
                                    onChange={(e) => setDailyGoal(e.target.value)}
                                    className="bg-background border-border text-foreground"
                                />
                                <Button
                                    onClick={updateDailyGoal}
                                    disabled={savingGoal}
                                    className="bg-purple-600 hover:bg-purple-700 text-white min-w-[100px]"
                                >
                                    {savingGoal ? "Saving..." : "Save"}
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                We'll use this to calculate your daily progress and streak.
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Account Actions */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-foreground">
                            <Shield className="h-5 w-5 text-blue-500" />
                            Account Security
                        </CardTitle>
                        <CardDescription className="text-muted-foreground">
                            Manage your session and account access.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-background">
                            <div className="space-y-1">
                                <h4 className="text-sm font-medium text-foreground">Sign Out</h4>
                                <p className="text-xs text-muted-foreground">End your current session on this device.</p>
                            </div>
                            <Button
                                variant="outline"
                                className="border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
                                onClick={async () => {
                                    const result = await import("@/lib/auth/auth-client").then(m => m.signOut());
                                    if (result.data) {
                                        router.push("/sign-in");
                                    } else {
                                        alert("Error signing out");
                                    }
                                }}
                            >
                                Sign Out
                            </Button>
                        </div>

                        <div className="pt-4 border-t border-border">
                            <h4 className="text-sm font-medium text-destructive mb-2">Danger Zone</h4>
                            <div className="flex items-center justify-between p-4 rounded-lg border border-destructive/30 bg-destructive/10 hover:bg-destructive/20 transition-colors">
                                <div className="space-y-1">
                                    <h4 className="text-sm font-medium text-destructive">Delete Account</h4>
                                    <p className="text-xs text-destructive/70">Permanently remove your account and all data.</p>
                                </div>
                                <Button variant="destructive" size="sm" className="opacity-80 hover:opacity-100" onClick={() => alert("Please contact support to delete your account.")}>
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

            </div>
        </div>
    );
}
