import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, TrendingUp, Shield, Layout } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground selection:bg-primary/30">

      {/* Background Gradients */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-primary/10 blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-purple-500/10 blur-[100px]" />
      </div>

      <main className="flex-1 z-10 relative">

        {/* Hero Section */}
        <section className="container mx-auto px-4 min-h-screen flex flex-col justify-center items-center text-center py-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary border border-border text-xs font-medium text-primary mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
            v1.0 is now live
          </div>

          <h1 className="mx-auto max-w-4xl text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent animate-in fade-in slide-in-from-bottom-8 duration-700">
            Master Your Job Search <br />
            <span className="text-foreground">With Precision.</span>
          </h1>

          <p className="mx-auto max-w-2xl text-lg text-muted-foreground mb-10 animate-in fade-in slide-in-from-bottom-12 duration-700 delay-100">
            Stop using spreadsheets. Track applications, visualize your progress,
            and land your dream job with our powerful Kanban-style tracker.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-16 duration-700 delay-200">
            <Link href="/sign-up">
              <Button size="lg" className="h-14 px-8 text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-lg transition-all hover:shadow-xl hover:scale-105">
                Get Started for Free <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button variant="outline" size="lg" className="h-14 px-8 text-base border-border bg-background/50 hover:bg-secondary/50 rounded-full backdrop-blur-sm">
                Sign In
              </Button>
            </Link>
          </div>

          <div className="mt-12 flex items-center justify-center gap-8 text-sm text-muted-foreground animate-in fade-in duration-1000 delay-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              <span>Free Forever</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              <span>No Credit Card</span>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="border-t border-border bg-secondary/20 min-h-screen flex flex-col justify-center py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-foreground mb-4">Everything you need to get hired</h2>
              <p className="text-muted-foreground">Streamline your workflow with our comprehensive suite of tools.</p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {/* Feature 1 */}
              <div className="group rounded-2xl border border-border bg-card p-8 hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-md">
                <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Layout className="h-6 w-6" />
                </div>
                <h3 className="mb-3 text-xl font-semibold text-foreground">
                  Kanban Board
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Visualize your pipeline. Drag and drop applications across stages from "Applied" to "Offer".
                </p>
              </div>

              {/* Feature 2 */}
              <div className="group rounded-2xl border border-border bg-card p-8 hover:border-purple-500/50 transition-all duration-300 shadow-sm hover:shadow-md">
                <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <h3 className="mb-3 text-xl font-semibold text-foreground">
                  Application Stats
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Track your daily progress, view activity heatmaps, and analyze your success rates.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="group rounded-2xl border border-border bg-card p-8 hover:border-blue-500/50 transition-all duration-300 shadow-sm hover:shadow-md">
                <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                  <Shield className="h-6 w-6" />
                </div>
                <h3 className="mb-3 text-xl font-semibold text-foreground">
                  Secure & Private
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Your data is yours. We prioritize security and privacy so you can focus on the interviews.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="min-h-[50vh] flex flex-col justify-center relative overflow-hidden py-20">
          <div className="absolute inset-0 bg-gradient-to-b from-background to-secondary/50 z-0" />
          <div className="container mx-auto px-4 relative z-10 text-center">
            <h2 className="text-4xl font-bold text-foreground mb-6">Ready to land your next role?</h2>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Join thousands of job seekers who have streamlined their search with TrackMyJob.
            </p>
            <Link href="/sign-up">
              <Button size="lg" className="h-16 px-10 text-lg font-semibold bg-primary text-primary-foreground hover:bg-primary/90 rounded-full transition-all hover:scale-105 shadow-lg">
                Start Tracking Now
              </Button>
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border bg-background py-12 text-center text-sm text-muted-foreground">
          <div className="container mx-auto px-4">
            <p>&copy; 2026 TrackMyJob. All rights reserved.</p>
          </div>
        </footer>

      </main>
    </div>
  );
}
