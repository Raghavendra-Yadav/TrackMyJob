"use client";

import { useState, useRef } from "react";
import { Button } from "./ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Upload, X } from "lucide-react";
import { useSession } from "@/lib/auth/auth-client";
import { useRouter } from "next/navigation";

interface ChangeAvatarDialogProps {
    children?: React.ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function ChangeAvatarDialog({ children, open, onOpenChange }: ChangeAvatarDialogProps) {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { data: session } = useSession();
    const router = useRouter();

    // Internal state for controlled dialog if props not provided
    const [internalOpen, setInternalOpen] = useState(false);

    const isControlled = open !== undefined && onOpenChange !== undefined;
    const isOpen = isControlled ? open : internalOpen;
    const setIsOpen = isControlled ? onOpenChange : setInternalOpen;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            if (selectedFile.size > 2 * 1024 * 1024) {
                alert("File size must be less than 2MB");
                return;
            }
            setFile(selectedFile);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await fetch("/api/user/avatar", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                throw new Error("Failed to upload avatar");
            }

            await response.json();

            // Close dialog and refresh
            setIsOpen(false);
            setFile(null);
            setPreview(null);

            // Force refresh to update session data
            router.refresh();
            window.location.reload(); // Hard reload ensures image is updated everywhere
        } catch (error) {
            console.error("Error uploading avatar:", error);
            alert("Failed to upload avatar. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleClear = () => {
        setFile(null);
        setPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="sm:max-w-md bg-card border-border text-foreground">
                <DialogHeader>
                    <DialogTitle className="text-foreground">Change Avatar</DialogTitle>
                    <DialogDescription className="text-muted-foreground">
                        Upload a new profile picture. Max size 2MB.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col items-center gap-6 py-4">
                    <Avatar className="h-32 w-32 border-2 border-border">
                        <AvatarImage src={preview || session?.user?.image || ""} className="object-cover" />
                        <AvatarFallback className="bg-secondary text-3xl">
                            {session?.user?.name?.[0]?.toUpperCase() || "U"}
                        </AvatarFallback>
                    </Avatar>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="secondary"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isLoading}
                            className="bg-secondary hover:bg-secondary/80 text-foreground"
                        >
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Image
                        </Button>
                        {preview && (
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={handleClear}
                                disabled={isLoading}
                                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        )}
                        <Input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleFileChange}
                        />
                    </div>
                </div>

                <DialogFooter className="sm:justify-end gap-2">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setIsOpen(false)}
                        disabled={isLoading}
                        className="text-muted-foreground hover:text-foreground"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        onClick={handleUpload}
                        disabled={!file || isLoading}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                        {isLoading ? "Saving..." : "Save Changes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
