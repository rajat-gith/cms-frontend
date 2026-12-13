"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown, UserCircle } from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useIsSignedIn } from "@/hooks/useIsSignedIn";
import { useUserStore } from "@/store/user.store";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,

} from "@/components/ui/dropdown-menu";
import Cookies from "js-cookie";
import { usePathname, useRouter } from "next/navigation";

export default function Navbar() {
    const { userProfile, clearUserProfile, isAuthenticated } = useUserStore();
    const router = useRouter();
    const pathname = usePathname();

    const isSignedIn = useIsSignedIn();
    const isAuthPage = pathname.startsWith("/auth/");

    const handleLogout = () => {
        Cookies.remove("token");
        clearUserProfile();
        router.replace("/auth/login");
    };

    return (
        <nav
            className="shrink-0 w-full z-50 border-b bg-background"
            style={{ paddingTop: "env(safe-area-inset-top)" }}
        >
            <div className="h-16 px-4 sm:px-6 flex items-center justify-between">
                <Link
                    href={isSignedIn ? "/dashboard" : "/"}
                    aria-label={isSignedIn ? "Go to dashboard" : "Go to home page"}
                    className="flex items-center gap-3"
                >
                    <Image
                        src="https://res.cloudinary.com/diuhlq1a4/image/upload/fl_preserve_transparency/v1748511099/cms_brysf0.jpg"
                        alt="Logo"
                        width={40}
                        height={40}
                        priority
                        className="dark:invert dark:mix-blend-screen"
                    />
                </Link>

                <div className="flex items-center gap-2">
                    <ThemeToggle />

                    {isSignedIn === false && !isAuthPage && (
                        <>
                            <Button variant="ghost" asChild>
                                <Link href="/auth/login">Log in</Link>
                            </Button>
                            <Button asChild>
                                <Link href="/auth/signup">Sign up</Link>
                            </Button>
                        </>
                    )}

                    {isAuthenticated && userProfile && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="flex items-center gap-2 text-secondary-foreground bg-secondary hover:bg-secondary/80 pl-2 pr-3 py-1.5 rounded-full border transition-colors cursor-pointer">
                                    <UserCircle className="w-7 h-7" />
                                    <span className="hidden sm:block text-base font-medium">
                                        {userProfile.username ?? "User"}
                                    </span>
                                    <ChevronDown className="w-4 h-4 opacity-60" />
                                </button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent
                                align="end"
                                className="p-2 w-40"
                            >
                                <DropdownMenuItem
                                    onClick={() => router.push("/profile")}
                                    className="cursor-pointer px-3 py-2"
                                >
                                    Profile
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={handleLogout}
                                    className="cursor-pointer text-red-600 focus:text-red-600 dark:text-red-400 dark:focus:text-red-400 px-3 py-2"
                                >
                                    Logout
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            </div>
        </nav>
    );
}