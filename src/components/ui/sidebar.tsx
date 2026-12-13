"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { SIDEBAR_MENU_ITEMS } from "@/utils/constants";

interface SidebarProps {
    isCollapsed: boolean;
    onNavigate?: () => void;
}

export default function Sidebar({ isCollapsed, onNavigate }: SidebarProps) {
    const pathname = usePathname();

    // Also matches sub-pages such as /dashboard/extra/language. /dashboard is
    // the parent of every page, so it has to match exactly.
    const isActivePath = (href: string) =>
        pathname === href ||
        (href !== "/dashboard" && pathname.startsWith(`${href}/`));

    return (
        <div
            className={cn(
                "h-full flex flex-col bg-muted text-muted-foreground py-6 transition-all duration-300 ease-in-out border-0 outline-none",
                isCollapsed ? "px-2" : "px-4"
            )}
        >
            <nav className="flex-1 space-y-2">
                {SIDEBAR_MENU_ITEMS.map(({ label, icon: Icon, href }) => {
                    const isActive = href ? isActivePath(href) : false;

                    return (
                        <Link
                            key={label}
                            href={href || "#"}
                            onClick={onNavigate}
                            aria-label={label}
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                                "outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                                isActive
                                    ? "bg-primary text-primary-foreground"
                                    : "hover:bg-accent hover:text-accent-foreground"
                            )}
                        >
                            <Icon className="w-5 h-5 flex-shrink-0" />
                            {!isCollapsed && (
                                <span className="truncate">{label}</span>
                            )}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}