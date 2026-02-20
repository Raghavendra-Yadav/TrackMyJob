"use client";

import { JobApplication, Column } from "@/lib/models/models.types";
import { Card, CardContent } from "./ui/card";
import {
  Edit2,
  ExternalLink,
  MoreVertical,
  Trash2,
  MapPin,
  Building2,
  DollarSign,
  Calendar,
  Briefcase,
  Clock,
  StickyNote,
  Link as LinkIcon
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import {
  deleteJobApplication,
  updateJobApplication,
} from "@/lib/actions/job-applications";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import React, { useState } from "react";
import { Badge } from "./ui/badge";

function getRelativeTime(dateString: string | Date | undefined) {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  const diffInDays = Math.floor(diffInSeconds / 86400);
  if (diffInDays < 30) return `${diffInDays}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

interface JobApplicationCardProps {
  job: JobApplication;
  columns?: Column[];
  dragHandleProps?: React.HTMLAttributes<HTMLElement>;
  renderAs?: "card" | "dialog_only";
  openDialog?: boolean;
  onOpenDialogChange?: (open: boolean) => void;
}

export default function JobApplicationCard({
  job,
  columns = [],
  dragHandleProps,
  renderAs = "card",
  openDialog,
  onOpenDialogChange,
}: JobApplicationCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [internalDetailState, setInternalDetailState] = useState(false);

  const showDetailPanel = openDialog !== undefined ? openDialog : internalDetailState;
  const setShowDetailPanel = onOpenDialogChange || setInternalDetailState;
  const [formData, setFormData] = useState({
    company: job.company,
    position: job.position,
    location: job.location || "",
    notes: job.notes || "",
    salary: job.salary || "",
    jobUrl: job.jobUrl || "",
    columnId: job.columnId || "",
    tags: job.tags?.join(", ") || "",
    description: job.description || "",
  });

  React.useEffect(() => {
    // Keep formData in sync when job prop changes (e.g. after a server update)
    setFormData({
      company: job.company,
      position: job.position,
      location: job.location || "",
      notes: job.notes || "",
      salary: job.salary || "",
      jobUrl: job.jobUrl || "",
      columnId: job.columnId || "",
      tags: job.tags?.join(", ") || "",
      description: job.description || "",
    });
  }, [job]);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    try {
      const result = await updateJobApplication(job._id, {
        ...formData,
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0),
      });

      if (!result?.error) {
        setIsEditing(false);
      }
    } catch (err) {
      console.error("Failed to update job application: ", err);
    }
  }

  async function handleDelete() {
    try {
      const result = await deleteJobApplication(job._id);

      if (result?.error) {
        console.error("Failed to delete job application:", result.error);
      }
    } catch (err) {
      console.error("Failed to delete job application: ", err);
    }
  }

  async function handleMove(newColumnId: string) {
    try {
      await updateJobApplication(job._id, {
        columnId: newColumnId,
      });
    } catch (err) {
      console.error("Failed to move job application: ", err);
    }
  }

  const currentColumn = columns.find(c => c._id === job.columnId);
  const statusName = currentColumn?.name || "Applied";

  // Status Color Logic based on typical Kanban column names
  let statusBadgeClass = "bg-secondary text-secondary-foreground";
  const lowerStatus = statusName.toLowerCase();

  if (lowerStatus.includes("interview")) {
    statusBadgeClass = "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300";
  } else if (lowerStatus.includes("offer") || lowerStatus.includes("accept")) {
    statusBadgeClass = "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300";
  } else if (lowerStatus.includes("reject") || lowerStatus.includes("pass")) {
    statusBadgeClass = "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300";
  } else if (lowerStatus.includes("screen") || lowerStatus.includes("call")) {
    statusBadgeClass = "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300";
  }

  return (
    <>
      {renderAs === "card" && (
        <Card
          className="group relative cursor-grab active:cursor-grabbing transition-all duration-200 hover:shadow-md hover:border-primary/40 bg-card border border-border rounded-lg overflow-hidden"
          onClick={() => setShowDetailPanel(true)}
          {...dragHandleProps}
        >
          <CardContent className="p-3 space-y-2.5">
            {/* Header area */}
            <div className="flex justify-between items-start gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground text-sm truncate leading-tight group-hover:text-primary transition-colors">
                  {job.position}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5 truncate">
                  <Building2 className="w-3 h-3 shrink-0" />
                  <span className="truncate font-medium">{job.company}</span>
                </div>
              </div>

              <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                {job.jobUrl && (
                  <a href={job.jobUrl} target="_blank" rel="noopener noreferrer" className="p-1 text-muted-foreground/50 hover:text-primary hover:bg-primary/10 rounded-md transition-colors mr-1">
                    <LinkIcon className="h-3 w-3" />
                  </a>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:bg-muted hover:text-foreground -mr-1.5 -mt-1 rounded-md text-foreground/50">
                      <MoreVertical className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="rounded-lg shadow-md border-border w-40">
                    <DropdownMenuItem onClick={() => setIsEditing(true)} className="cursor-pointer">
                      <Edit2 className="mr-2 h-4 w-4" />
                      <span>Edit</span>
                    </DropdownMenuItem>
                    {columns.length > 1 && (
                      <>
                        <DropdownMenuSeparator />
                        {columns
                          .filter((c) => c._id !== job.columnId)
                          .map((column, key) => (
                            <DropdownMenuItem
                              key={key}
                              onClick={() => handleMove(column._id)}
                              className="cursor-pointer"
                            >
                              Move to {column.name}
                            </DropdownMenuItem>
                          ))}
                      </>
                    )}
                    {job.jobUrl && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="cursor-pointer" asChild>
                          <a href={job.jobUrl} target="_blank" rel="noopener noreferrer" className="flex items-center w-full">
                            <ExternalLink className="mr-2 h-4 w-4" />
                            <span>View Listing</span>
                          </a>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer"
                      onClick={() => handleDelete()}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      <span>Delete</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Quick Info Grid */}
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-medium text-muted-foreground">
              {job.location && (
                <div className="flex items-center gap-1 truncate">
                  <MapPin className="h-3 w-3 shrink-0 opacity-70" />
                  <span className="truncate max-w-[90px]">{job.location}</span>
                </div>
              )}
              {job.salary && (
                <div className="flex items-center gap-1 truncate text-emerald-600 dark:text-emerald-400">
                  <DollarSign className="h-3 w-3 shrink-0" />
                  <span className="truncate max-w-[90px]">{job.salary}</span>
                </div>
              )}
              {job.notes && (
                <div className="flex items-center gap-1 truncate text-amber-600 dark:text-amber-500">
                  <StickyNote className="h-3 w-3 shrink-0 opacity-80" />
                  <span className="truncate max-w-[70px]">Notes</span>
                </div>
              )}
            </div>

            {/* Footer Area */}
            <div className="pt-2 border-t border-border/50 flex items-center justify-between gap-2 overflow-hidden">
              <div className="flex flex-wrap gap-1 items-center overflow-hidden h-[18px]">
                {job.tags && job.tags.length > 0 ? (
                  job.tags.slice(0, 2).map((tag, idx) => (
                    <span key={idx} className="truncate text-[9px] font-semibold bg-primary/10 text-primary border border-primary/20 px-1.5 rounded-sm uppercase tracking-wider max-w-[65px]">
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="text-[9px] text-muted-foreground/50 italic opacity-0">...</span>
                )}
              </div>
              {job.createdAt && (
                <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-medium shrink-0" title={new Date(job.createdAt).toLocaleDateString()}>
                  <Clock className="h-3 w-3 opacity-60" />
                  {getRelativeTime(job.createdAt.toString())}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Details Panel */}
      <Dialog open={showDetailPanel} onOpenChange={setShowDetailPanel}>
        <DialogContent className="sm:max-w-xl p-0 overflow-hidden bg-background border-border shadow-2xl rounded-2xl">
          <DialogHeader className="sr-only">
            <DialogTitle>{job.position} at {job.company}</DialogTitle>
          </DialogHeader>
          {/* Cover Header Design */}
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-border/50 p-6 sm:p-8">
            <div className="flex justify-between items-start">
              <div className="space-y-1.5 pr-6">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground leading-tight tracking-tight">
                  {job.position}
                </h2>
                <div className="flex items-center gap-2 text-primary font-medium text-lg">
                  <Building2 className="h-5 w-5" />
                  <span>{job.company}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => { setShowDetailPanel(false); setIsEditing(true); }} className="h-9 gap-1.5 rounded-full px-4 shadow-sm">
                  <Edit2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Edit</span>
                </Button>
                {job.jobUrl && (
                  <Button asChild variant="default" size="sm" className="h-9 gap-1.5 rounded-full px-4 shadow-md bg-primary text-primary-foreground hover:bg-primary/90">
                    <a href={job.jobUrl} target="_blank" rel="noreferrer">
                      <span>Listing</span>
                      <ExternalLink className="h-3.5 w-3.5 ml-1" />
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Badge variant="outline" className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-lg border-2 ${statusBadgeClass} border-transparent bg-transparent bg-opacity-10 dark:bg-opacity-10`}>
                Status: {statusName}
              </Badge>
              {job.createdAt && (
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 opacity-70" />
                  Added {new Date(job.createdAt).toLocaleDateString()}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-card border border-border shadow-sm transition-colors hover:border-primary/30">
                <MapPin className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Location</span>
                  <span className="font-medium text-foreground">{job.location || "Not specified"}</span>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-xl bg-card border border-border shadow-sm transition-colors hover:border-primary/30">
                <DollarSign className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Compensation</span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">{job.salary || "Not specified"}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                About The Role
              </h3>
              <div className="text-sm text-foreground/90 leading-relaxed max-h-[250px] overflow-y-auto pr-2 whitespace-pre-wrap bg-muted/20 p-4 border border-border/50 rounded-xl">
                {job.description || <span className="text-muted-foreground italic">No description provided.</span>}
              </div>
            </div>

            {job.tags && job.tags.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Tags & Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.tags.map((tag, i) => (
                    <Badge key={i} variant="secondary" className="bg-secondary text-secondary-foreground font-medium rounded-lg px-3 py-1">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {job.notes && (
              <div className="p-5 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 text-sm shadow-sm relative overflow-hidden flex flex-col">
                <div className="absolute top-0 left-0 w-1 h-full bg-amber-400" />
                <h4 className="font-bold text-amber-900 dark:text-amber-300 mb-2 uppercase tracking-wide text-xs">Personal Notes</h4>
                <p className="text-amber-800 dark:text-amber-200/90 leading-relaxed whitespace-pre-wrap">{job.notes}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="sm:max-w-[500px] p-6 rounded-2xl">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-xl">Edit Application</DialogTitle>
          </DialogHeader>
          <form className="space-y-5" onSubmit={handleUpdate}>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-company" className="text-xs font-semibold uppercase text-muted-foreground">Company</Label>
                <Input
                  id="edit-company"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="h-10 rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-position" className="text-xs font-semibold uppercase text-muted-foreground">Position</Label>
                <Input
                  id="edit-position"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="h-10 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-location" className="text-xs font-semibold uppercase text-muted-foreground">Location</Label>
                <Input
                  id="edit-location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="h-10 rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-salary" className="text-xs font-semibold uppercase text-muted-foreground">Salary</Label>
                <Input
                  id="edit-salary"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                  className="h-10 rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-jobUrl" className="text-xs font-semibold uppercase text-muted-foreground">Job Listing URL</Label>
              <Input
                id="edit-jobUrl"
                type="url"
                value={formData.jobUrl}
                onChange={(e) => setFormData({ ...formData, jobUrl: e.target.value })}
                className="h-10 rounded-lg"
                placeholder="https://..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-tags" className="text-xs font-semibold uppercase text-muted-foreground">Tags (comma separated)</Label>
              <Input
                id="edit-tags"
                placeholder="React, Next.js, Remote..."
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="h-10 rounded-lg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-notes" className="text-xs font-semibold uppercase text-muted-foreground">Description & Notes</Label>
              <Textarea
                id="edit-notes"
                placeholder="Application details, description, or notes..."
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="min-h-[100px] resize-y rounded-lg shadow-sm"
              />
            </div>

            <DialogFooter className="pt-4 border-t border-border mt-6">
              <Button type="button" variant="ghost" className="rounded-full" onClick={() => setIsEditing(false)}>Cancel</Button>
              <Button type="submit" className="rounded-full px-6 shadow-md shadow-primary/20">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
