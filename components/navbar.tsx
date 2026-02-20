"use client";

import { useSession } from "@/lib/auth/auth-client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import SignOutButton from "./sign-out-btn";
import { ChangeAvatarDialog } from "./change-avatar-dialog";
import { LayoutDashboard, LineChart, Settings, FileText } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

export default function Navbar() {
  const { data: session } = useSession();
  const [isAvatarDialogOpen, setIsAvatarDialogOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { name: "Board", href: "/dashboard", icon: LayoutDashboard },
    { name: "Resumes", href: "/resumes", icon: FileText },
    { name: "Reports", href: "/reports", icon: LineChart },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <div className="w-full sticky top-0 z-50">
      <ChangeAvatarDialog
        open={isAvatarDialogOpen}
        onOpenChange={setIsAvatarDialogOpen}
      />
      <nav className="flex h-16 w-full items-center justify-between border-b border-border bg-background/80 backdrop-blur-md px-6 transition-all">
        {/* Logo */}
        <Link
          href={session ? "/dashboard" : "/"}
          className="flex items-center gap-2 group"
        >
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 group-hover:bg-primary/20 transition-colors">
            <div className="h-3 w-3 rounded-sm bg-primary transform group-hover:scale-110 transition-transform" />
          </div>
          <span className="text-lg font-semibold text-foreground tracking-tight group-hover:text-primary transition-colors">
            TrackMyJob
          </span>
        </Link>

        {/* Navigation Items (Center) - Only visible if signed in */}
        {session?.user && (
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
                    ${isActive
                      ? "bg-secondary text-foreground shadow-sm ring-1 ring-border"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                    }
                  `}
                >
                  <item.icon className={`h-4 w-4 ${isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`} />
                  {item.name}
                </Link>
              );
            })}
          </div>
        )}

        {/* Right Side Actions */}
        <div className="flex items-center gap-4">
          <ThemeToggle />

          {session?.user ? (
            <div className="flex items-center gap-4">
              {/* User Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-10 w-10 rounded-full p-0 overflow-hidden hover:ring-2 hover:ring-primary/50 transition-all duration-300"
                  >
                    <Avatar className="h-full w-full">
                      <AvatarImage
                        src={session.user.image || ""}
                        alt={session.user.name || "User Avatar"}
                        className="object-cover"
                      />
                      <AvatarFallback className="bg-gradient-to-br from-primary to-purple-500 text-white font-medium">
                        {session.user.name?.[0]?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  className="w-64"
                  align="end"
                >
                  <div className="px-2 py-3 border-b border-border mb-2">
                    <p className="text-sm font-medium text-foreground truncate">
                      {session.user.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {session.user.email}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <DropdownMenuItem
                      className="cursor-pointer"
                      onSelect={() => setIsAvatarDialogOpen(true)}
                    >
                      <div className="flex items-center gap-2 w-full">
                        <div className="h-2 w-2 rounded-full bg-primary/50 group-hover:bg-primary transition-colors" />
                        <span>Change Avatar</span>
                      </div>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      className="cursor-pointer"
                      onClick={() => window.location.href = '/settings'}
                    >
                      <div className="flex items-center gap-2 w-full">
                        <Settings className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground" />
                        <span>Settings</span>
                      </div>
                    </DropdownMenuItem>
                  </div>

                  <DropdownMenuSeparator className="my-2" />

                  <div className="px-1">
                    <SignOutButton />
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/sign-in">
                <Button
                  variant="ghost"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-transparent"
                >
                  Log In
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-5 h-9 text-sm shadow-md hover:shadow-lg transition-all">
                  Start for free
                </Button>
              </Link>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}
