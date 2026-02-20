"use client";

import { Plus, Sparkles, Upload } from "lucide-react";
import { Button } from "./ui/button";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import React, { useState, useRef } from "react";
import { createJobApplication } from "@/lib/actions/job-applications";
import { fetchLogoFromUrl } from "@/lib/actions/fetch-logo";

interface CreateJobApplicationDialogProps {
  columnId: string;
  boardId: string;
}

const INITIAL_FORM_DATA = {
  company: "",
  position: "",
  location: "",
  notes: "",
  salary: "",
  jobUrl: "",
  logoUrl: "",
  tags: "",
  description: "",
};

export default function CreateJobApplicationDialog({
  columnId,
  boardId,
}: CreateJobApplicationDialogProps) {
  const [open, setOpen] = useState<boolean>(false);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit for logos
        alert("Logo file size must be less than 1MB");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setLogoPreview(base64);
        setFormData(prev => ({ ...prev, logoUrl: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };



  const handleCompanyChange = async (name: string) => {
    setFormData((prev) => ({ ...prev, company: name }));
    if (name.length > 2) {
      const domain = name.replace(/[\s\W]+/g, '').toLowerCase() + ".com";
      const newLogo = `https://logo.clearbit.com/${domain}`;
      setLogoPreview(newLogo);
      setFormData(prev => ({ ...prev, logoUrl: newLogo }));
    } else {
      setLogoPreview(null);
      setFormData(prev => ({ ...prev, logoUrl: "" }));
    }
  };



  const handleJobUrlChange = (url: string) => {
    setFormData((prev) => ({ ...prev, jobUrl: url }));

    // Basic validation to avoid spamming the server
    if (url.length < 10 || !url.includes(".")) return;

    setIsDetecting(true);

    // Debounce or just wait a bit? Let's just run it.
    // Ideally use useDebounce but for now just running it is okay if user pauses or pastes.
    // Better: only run if it looks like a full URL
    try {
      new URL(url); // valid URL check

      fetchLogoFromUrl(url).then((result) => {
        if (result.logoUrl) {
          setLogoPreview(result.logoUrl);
          // Sync with formData immediately to ensure it's saved correctly
          setFormData(prev => ({ ...prev, logoUrl: result.logoUrl || "" }));
        }

        if (result.companyName && !formData.company) {
          // Heuristic: clean up title if needed, but often site_name is good.
          setFormData(prev => ({ ...prev, company: result.companyName || "" }));
        } else if (!formData.company) {
          // Fallback domain extraction if server didn't find name
          try {
            const hostname = new URL(url).hostname;
            const cleanDomain = hostname.replace(/^www\./, '');
            const parts = cleanDomain.split('.');
            const companyName = parts.length > 2 ? parts[parts.length - 2] : parts[0];
            setFormData(prev => ({
              ...prev,
              company: companyName.charAt(0).toUpperCase() + companyName.slice(1)
            }));
          } catch (e) { }
        }
      }).finally(() => setIsDetecting(false));

    } catch (e) {
      setIsDetecting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      // Explicitly pick the logo from preview if formData doesn't have it (or vice versa)
      const finalLogoUrl = logoPreview || formData.logoUrl || "";

      const result = await createJobApplication({
        ...formData,
        logoUrl: finalLogoUrl,
        columnId,
        boardId,
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0),
      });

      if (result && !result.error) {
        setFormData(INITIAL_FORM_DATA);
        setLogoPreview(null);
        setOpen(false);
      } else {
        console.error("Failed to create job: ", result?.error);
      }
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="w-full mb-3 justify-start text-muted-foreground hover:text-primary hover:bg-secondary/50 border border-dashed border-border hover:border-primary/30 h-10 rounded-xl transition-all"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Job
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden bg-background border-border shadow-xl rounded-2xl">
        <DialogHeader className="px-6 pt-6 pb-2">
          <DialogTitle className="text-xl font-bold tracking-tight">Add Application</DialogTitle>
          <DialogDescription className="text-muted-foreground/80">
            Track a new job opportunity.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="px-6 py-4 space-y-5">
            {/* Quick Fill */}
            <div className="space-y-2">
              <Label htmlFor="jobUrl" className="text-xs font-semibold text-primary/80 uppercase tracking-wide">
                Quick Fill (Optional)
              </Label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  <Sparkles className={`h-4 w-4 ${isDetecting ? "text-primary animate-pulse" : "text-muted-foreground/40 group-focus-within:text-primary transition-colors"}`} />
                </div>
                <Input
                  id="jobUrl"
                  value={formData.jobUrl}
                  onChange={(e) => handleJobUrlChange(e.target.value)}
                  placeholder="Paste LinkedIn or job post URL..."
                  className="pl-9 h-10 bg-secondary/30 border-transparent hover:border-border/50 focus:bg-background focus:border-primary/20 rounded-lg transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-[1fr_auto] gap-3 items-end">
              <div className="space-y-1.5 flex-1">
                <Label htmlFor="company" className="text-sm font-medium">Company</Label>
                <Input
                  id="company"
                  required
                  placeholder="Company Name"
                  value={formData.company}
                  onChange={(e) => handleCompanyChange(e.target.value)}
                  className="h-10 rounded-lg"
                />
              </div>

              {/* Logo / Upload */}
              <div className="space-y-1.5">
                <Label className="text-sm font-medium opacity-0">Logo</Label>
                <div
                  className="h-10 w-10 rounded-lg border border-border bg-secondary/20 flex items-center justify-center overflow-hidden relative cursor-pointer hover:bg-secondary/40 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload Logo"
                >
                  {(logoPreview || formData.logoUrl) ? (
                    <Image
                      src={logoPreview || formData.logoUrl || ""}
                      alt="Logo"
                      fill
                      unoptimized // Because they come from random dynamic external domains
                      className="object-contain p-1"
                      onError={() => {
                        if (logoPreview && !logoPreview.includes('google.com')) {
                          try {
                            const domain = formData.company.replace(/[\s\W]+/g, '').toLowerCase() || "example";
                            setLogoPreview(`https://www.google.com/s2/favicons?domain=${domain}.com&sz=128`);
                          } catch (e) { setLogoPreview(null); }
                        } else { setLogoPreview(null); }
                      }}
                    />
                  ) : (
                    <Upload className="h-4 w-4 text-muted-foreground/50" />
                  )}
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="position" className="text-sm font-medium">Position</Label>
              <Input
                id="position"
                required
                placeholder="Job Title"
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                className="h-10 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="salary" className="text-sm font-medium">Salary</Label>
                <Input
                  id="salary"
                  placeholder="e.g. $120k"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                  className="h-10 rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="location" className="text-sm font-medium">Location</Label>
                <Input
                  id="location"
                  placeholder="City / Remote"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="h-10 rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <Input
                placeholder="Tags (Remote, Full-time...)"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="h-9 text-sm rounded-lg"
              />
              <Textarea
                placeholder="Notes..."
                rows={2}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="min-h-[60px] text-sm rounded-lg resize-none"
              />
            </div>
          </div>

          <DialogFooter className="px-6 py-4 bg-muted/20 border-t border-border/40 flex items-center justify-between sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
              className="text-muted-foreground hover:text-foreground rounded-lg h-9"
            >
              Cancel
            </Button>
            <Button type="submit" className="h-9 rounded-lg px-6 font-medium">
              Create
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
