"use client";

import { useEffect, useState } from "react";
import { Upload, FileText, Trash2, Crosshair, Eye, ArrowLeft, Loader2, Sparkles, Briefcase, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import JobApplicationCard from "@/components/job-application-card";

interface Resume {
    _id: string;
    userId: string;
    fileName: string;
    tags: string[];
    createdAt: string;
}

interface MatchResult {
    jobId: string;
    company: string;
    position: string;
    score: number;
    tags: string[];
    job?: any;
}

export default function ResumesPage() {
    const [resumes, setResumes] = useState<Resume[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [uploadTags, setUploadTags] = useState("");
    const [isUploadOpen, setIsUploadOpen] = useState(false);

    const [selectedResume, setSelectedResume] = useState<Resume | null>(null);
    const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
    const [fetchingMatches, setFetchingMatches] = useState(false);
    const [viewMode, setViewMode] = useState<"preview" | "matches">("preview");
    const [selectedJobMatch, setSelectedJobMatch] = useState<any>(null);

    useEffect(() => {
        fetchResumes();
    }, []);

    async function fetchResumes() {
        try {
            const res = await fetch("/api/resumes");
            const data = await res.json();
            if (data.resumes) {
                setResumes(data.resumes);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }

    async function handleUpload(e: React.FormEvent) {
        e.preventDefault();
        if (!uploadFile) return;

        setUploading(true);
        const formData = new FormData();
        formData.append("file", uploadFile);

        const tagsArray = uploadTags.split(",").map((t) => t.trim()).filter((t) => t.length > 0);
        formData.append("tags", JSON.stringify(tagsArray));

        try {
            const res = await fetch("/api/resumes", {
                method: "POST",
                body: formData,
            });

            if (res.ok) {
                setIsUploadOpen(false);
                setUploadFile(null);
                setUploadTags("");
                fetchResumes();
            } else {
                const errorData = await res.json().catch(() => ({ error: "Unknown error" }));
                alert(`Upload failed: ${errorData.error || res.statusText}`);
            }
        } catch (error) {
            console.error("Upload error", error);
        } finally {
            setUploading(false);
        }
    }

    async function handleDelete(id: string) {
        if (!confirm("Delete this resume forever?")) return;
        try {
            const res = await fetch(`/api/resumes/${id}`, { method: "DELETE" });
            if (res.ok) {
                fetchResumes();
                if (selectedResume?._id === id) {
                    setSelectedResume(null);
                    setMatchResults([]);
                }
            }
        } catch (error) {
            console.error("Delete error", error);
        }
    }

    async function fetchMatches(resume: Resume) {
        setFetchingMatches(true);
        setMatchResults([]);
        try {
            const res = await fetch(`/api/resumes/${resume._id}/matches`);
            const data = await res.json();
            if (data.matches) {
                setMatchResults(data.matches);
            }
        } catch (error) {
            console.error("Match error", error);
        } finally {
            setFetchingMatches(false);
        }
    }

    function handleSelectResume(resume: Resume) {
        setSelectedResume(resume);
        setViewMode("preview");
        fetchMatches(resume);
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[70vh]">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className="container mx-auto px-6 max-w-7xl py-12 pb-24 animate-in fade-in duration-700">

            {!selectedResume ? (
                // --- GRID VIEW (NO RESUME SELECTED) ---
                <div className="space-y-12">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-card/60 backdrop-blur-xl p-8 rounded-3xl border border-border/50 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-purple-500 opacity-80" />
                        <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

                        <div className="z-10">
                            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent mb-3">
                                Resume Intelligence
                            </h1>
                            <p className="text-muted-foreground text-lg max-w-xl">
                                Centralize your files, parse core highlights, and intelligently track matches against real job applications.
                            </p>
                        </div>

                        <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
                            <DialogTrigger asChild>
                                <Button size="lg" className="rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 gap-2 h-14 px-8 text-base bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 border-0">
                                    <Upload className="w-5 h-5" />
                                    Import Document
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50 rounded-2xl shadow-2xl">
                                <DialogHeader>
                                    <DialogTitle className="text-2xl font-bold">Upload Resume</DialogTitle>
                                    <DialogDescription className="text-base text-muted-foreground">
                                        Import a PDF file to enable instant AI matching against your tracked jobs.
                                    </DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleUpload} className="space-y-6 py-4">
                                    <div className="space-y-3">
                                        <Label htmlFor="resume" className="font-semibold text-foreground">File Selection (PDF only)</Label>
                                        <div className="relative group cursor-pointer">
                                            <Input
                                                id="resume"
                                                type="file"
                                                accept="application/pdf"
                                                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                                                className="absolute inset-0 w-full h-full opacity-0 z-20 cursor-pointer"
                                                required
                                            />
                                            <div className="w-full h-32 border-2 border-dashed border-border group-hover:border-primary/50 group-hover:bg-primary/5 transition-all rounded-xl flex flex-col items-center justify-center gap-2">
                                                <Upload className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                                                <span className="text-sm font-medium text-muted-foreground">
                                                    {uploadFile ? uploadFile.name : "Click or drag file to upload"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <Label htmlFor="tags" className="font-semibold text-foreground">Functional Tags</Label>
                                        <Input
                                            id="tags"
                                            className="h-12 bg-muted/30 border-border/50 rounded-xl"
                                            placeholder="e.g. Design, Backend, Ruby"
                                            value={uploadTags}
                                            onChange={(e) => setUploadTags(e.target.value)}
                                        />
                                    </div>
                                    <Button type="submit" size="lg" disabled={uploading || !uploadFile} className="w-full h-12 rounded-xl text-base font-semibold">
                                        {uploading ? (
                                            <>
                                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                                Crunching Data...
                                            </>
                                        ) : "Analyze & Save"}
                                    </Button>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>

                    <div className="space-y-6 relative">
                        {resumes.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-[300px] border-2 border-dashed border-border/50 rounded-3xl bg-muted/10 text-center p-8">
                                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6 shadow-inner">
                                    <FileText className="w-10 h-10 text-primary/60" />
                                </div>
                                <h3 className="text-2xl font-bold mb-3">No Resumes Found</h3>
                                <p className="text-muted-foreground text-lg max-w-md">
                                    Upload your first timeline or portfolio document to unveil AI-powered matches.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {resumes.map((resume) => (
                                    <div
                                        key={resume._id}
                                        onClick={() => handleSelectResume(resume)}
                                        className="group relative flex flex-col h-[280px] p-6 rounded-3xl border border-border bg-card hover:bg-muted/10 hover:border-primary/30 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 cursor-pointer overflow-hidden"
                                    >
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/5 rounded-full blur-2xl transition-opacity opacity-0 group-hover:opacity-100" />

                                        <div className="flex justify-between items-start mb-6">
                                            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary/10 to-purple-500/10 flex items-center justify-center border border-primary/10 group-hover:scale-110 transition-transform duration-300">
                                                <FileText className="w-7 h-7 text-primary group-hover:text-purple-500 transition-colors" />
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive hover:bg-destructive/10 -mr-2 -mt-2 transition-all rounded-full"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDelete(resume._id);
                                                }}
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </Button>
                                        </div>

                                        <div className="flex-1">
                                            <h3 className="font-bold text-xl line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                                                {resume.fileName}
                                            </h3>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-3 font-medium">
                                                <Calendar className="w-4 h-4" />
                                                {new Date(resume.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </div>
                                        </div>

                                        <div className="mt-4 pt-4 border-t border-border/50">
                                            {resume.tags && resume.tags.length > 0 ? (
                                                <div className="flex flex-wrap gap-2 truncate">
                                                    {resume.tags.slice(0, 3).map(t => (
                                                        <Badge key={t} variant="secondary" className="bg-secondary/50 hover:bg-secondary text-xs rounded-lg px-2.5 py-1">
                                                            {t}
                                                        </Badge>
                                                    ))}
                                                    {resume.tags.length > 3 && (
                                                        <Badge variant="outline" className="text-xs rounded-lg px-2.5 py-1 border-dashed">
                                                            +{resume.tags.length - 3}
                                                        </Badge>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-xs text-muted-foreground font-medium italic">No tags specified</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                // --- DETAILED VIEW (RESUME SELECTED) ---
                <div className="flex flex-col h-[calc(100vh-8rem)]">
                    {/* Header bar */}
                    <div className="flex items-center justify-between mb-8 pb-6 border-b border-border/60">
                        <div className="flex items-center gap-4">
                            <Button
                                variant="outline"
                                size="icon"
                                className="rounded-full h-12 w-12 hover:bg-secondary hover:text-foreground transition-all shadow-sm"
                                onClick={() => setSelectedResume(null)}
                            >
                                <ArrowLeft className="w-5 h-5" />
                            </Button>
                            <div>
                                <h2 className="text-3xl font-extrabold tracking-tight truncate max-w-[400px] md:max-w-xl">
                                    {selectedResume.fileName}
                                </h2>
                                <div className="flex items-center gap-3 mt-2 text-muted-foreground font-medium text-sm">
                                    <span>Uploaded {new Date(selectedResume.createdAt).toLocaleDateString()}</span>
                                    {selectedResume.tags && selectedResume.tags.length > 0 && (
                                        <>
                                            <span className="w-1.5 h-1.5 rounded-full bg-border" />
                                            <div className="flex items-center gap-1.5">
                                                {selectedResume.tags.map(t => (
                                                    <Badge key={t} variant="outline" className="font-normal text-xs bg-muted/20 border-border/50">
                                                        {t}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex bg-muted/30 p-1.5 rounded-2xl border border-border/50 shadow-inner">
                            <Button
                                variant={viewMode === "preview" ? "default" : "ghost"}
                                className={`rounded-xl px-6 h-11 font-semibold ${viewMode === "preview" ? "shadow-md" : "text-muted-foreground hover:text-foreground"}`}
                                onClick={() => setViewMode("preview")}
                            >
                                <Eye className="w-4 h-4 mr-2" />
                                Full Document
                            </Button>
                            <Button
                                variant={viewMode === "matches" ? "default" : "ghost"}
                                className={`rounded-xl px-6 h-11 font-semibold ${viewMode === "matches" ? "shadow-md bg-gradient-to-r from-purple-500 to-indigo-500 text-white hover:from-purple-600 hover:to-indigo-600" : "text-muted-foreground hover:text-foreground"}`}
                                onClick={() => setViewMode("matches")}
                            >
                                <Sparkles className="w-4 h-4 mr-2" />
                                Job Matches
                            </Button>
                        </div>
                    </div>

                    {/* View Area Content */}
                    <div className="flex-1 rounded-3xl border border-border/50 bg-card/40 shadow-xl overflow-hidden relative backdrop-blur-3xl animate-in slide-in-from-bottom-4 duration-500">
                        {viewMode === "preview" ? (
                            <iframe
                                src={`/api/resumes/${selectedResume._id}/pdf#toolbar=0&navpanes=0`}
                                className="w-full h-full border-0 absolute inset-0 bg-white/5 dark:bg-black/5"
                                title="Resume PDF View"
                            />
                        ) : (
                            <div className="h-full overflow-y-auto p-8 relative">
                                <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-purple-500/5 to-transparent pointer-events-none" />

                                <div className="flex items-center gap-3 mb-8">
                                    <div className="p-3 bg-purple-500/10 text-purple-500 rounded-xl">
                                        <Crosshair className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold">Compatibility Report</h3>
                                        <p className="text-muted-foreground">TF-IDF analysis against your job applications</p>
                                    </div>
                                </div>

                                {fetchingMatches ? (
                                    <div className="flex flex-col items-center justify-center h-[50vh] text-center">
                                        <Loader2 className="w-12 h-12 text-purple-500 animate-spin mb-6" />
                                        <h4 className="text-xl font-semibold mb-2">Analyzing semantics...</h4>
                                        <p className="text-muted-foreground max-w-sm">Comparing document keywords, weights, and vectors against your application history.</p>
                                    </div>
                                ) : matchResults.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-[50vh] text-center border-2 border-dashed border-border/50 rounded-3xl bg-background/50">
                                        <Briefcase className="w-16 h-16 text-muted-foreground/30 mb-6" />
                                        <h4 className="text-xl font-bold mb-2 text-foreground/80">Insufficient Data</h4>
                                        <p className="text-muted-foreground max-w-sm mb-6">No matching roles found. Make sure you have added job applications to your board to run the analysis.</p>
                                        <Button variant="outline" className="rounded-full h-12 px-8" onClick={() => window.location.href = '/dashboard'}>
                                            Go to Board
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="grid gap-4 max-w-5xl mx-auto">
                                        {matchResults.map((match) => (
                                            <div
                                                key={match.jobId}
                                                onClick={() => match.job && setSelectedJobMatch(match.job)}
                                                className="group p-6 bg-background rounded-2xl border border-border/50 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between hover:shadow-lg hover:border-purple-500/30 transition-all duration-300 cursor-pointer"
                                            >
                                                <div className="flex-1 flex gap-5">
                                                    <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground font-bold text-lg border">
                                                        {match.company.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-xl group-hover:text-purple-500 transition-colors">{match.position}</h4>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <span className="font-medium text-foreground/80">{match.company}</span>
                                                        </div>
                                                        {match.tags && match.tags.length > 0 && (
                                                            <div className="flex flex-wrap gap-1.5 mt-3">
                                                                {match.tags.map(t => (
                                                                    <Badge key={t} variant="secondary" className="text-xs font-medium px-2 py-0.5 bg-muted/50 hover:bg-muted">
                                                                        {t}
                                                                    </Badge>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-6 pl-6 sm:border-l border-border/50 min-w-[200px] shrink-0 justify-end">
                                                    <div className="flex flex-col items-end gap-1">
                                                        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Match Score</span>
                                                        <div className={`text-3xl font-black tabular-nums transition-colors duration-500 ${match.score > 75 ? "text-emerald-500" :
                                                            match.score > 50 ? "text-amber-500" :
                                                                "text-rose-500"
                                                            }`}>
                                                            {match.score}%
                                                        </div>
                                                    </div>

                                                    <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                                                        <div className="absolute inset-0 rounded-full bg-background shadow-inner" />
                                                        <svg className="w-full h-full transform -rotate-90 relative z-10 drop-shadow-sm">
                                                            <circle
                                                                cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent"
                                                                className="text-muted/30"
                                                            />
                                                            <circle
                                                                cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent"
                                                                strokeDasharray="175.9"
                                                                strokeDashoffset={175.9 - (175.9 * match.score) / 100}
                                                                strokeLinecap="round"
                                                                className={`transition-all duration-1000 ease-out ${match.score > 75 ? "text-emerald-500" :
                                                                    match.score > 50 ? "text-amber-500" :
                                                                        "text-rose-500"
                                                                    }`}
                                                            />
                                                        </svg>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {selectedJobMatch && (
                <JobApplicationCard
                    job={selectedJobMatch}
                    renderAs="dialog_only"
                    openDialog={!!selectedJobMatch}
                    onOpenDialogChange={(open) => !open && setSelectedJobMatch(null)}
                />
            )}
        </div>
    );
}
