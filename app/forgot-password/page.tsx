"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgetPassword } from "@/lib/auth/auth-client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const result = await forgetPassword({
                email,
                redirectTo: "/reset-password"
            });

            if (result?.error) {
                setError(result.error.message || "Failed to send reset email");
            } else {
                setSuccess(true);
            }
        } catch (err) {
            setError("An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="w-full min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
            {/* Background Gradients */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-teal-500/10 blur-[100px]" />
                <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-purple-500/10 blur-[100px]" />
            </div>

            <div className="absolute top-8 left-8 z-10">
                <Link href="/sign-in" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors group">
                    <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                    Back to sign in
                </Link>
            </div>

            <div className="w-full max-w-[400px] p-6 z-10">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Reset Password</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Enter your email to receive a password reset link.
                    </p>
                </div>

                {success ? (
                    <div className="space-y-6 text-center">
                        <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                            <p className="text-sm font-medium text-primary">
                                If an account exists with that email, we have sent a password reset link.
                            </p>
                        </div>
                        <Link href="/sign-in">
                            <Button className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg transition-all shadow-md mt-4">
                                Return to Sign In
                            </Button>
                        </Link>
                    </div>
                ) : (
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div className="space-y-4">
                            {error && (
                                <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-sm font-medium text-foreground">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@example.com"
                                    required
                                    className="bg-secondary/50 border-input text-foreground h-11 placeholder:text-muted-foreground focus:border-primary/50 focus:ring-primary/20 rounded-lg transition-all"
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg transition-all hover:scale-[1.02] shadow-md"
                        >
                            {loading ? "Sending..." : "Send Reset Link"}
                        </Button>
                    </form>
                )}
            </div>
        </div>
    );
}
