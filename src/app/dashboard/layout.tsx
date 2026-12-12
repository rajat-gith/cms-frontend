"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/ui/sidebar";
import { ChevronRight, ChevronLeft, Menu, X } from "lucide-react";

export default function DashboardLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const [isCollapsed, setIsCollapsed] = useState(false);
	const [isMobileOpen, setIsMobileOpen] = useState(false);
	const pathname = usePathname();

	const mainRef = useRef<HTMLElement>(null);

	// On every route change, close the mobile drawer and start at the top.
	// <main> is what scrolls here, not the window, so Next doesn't reset it.
	useEffect(() => {
		setIsMobileOpen(false);
		mainRef.current?.scrollTo(0, 0);
	}, [pathname]);

	return (
		<div className="relative flex h-full min-h-0 w-full overflow-hidden">
			{/* Mobile backdrop */}
			{isMobileOpen && (
				<div
					className="absolute inset-0 z-40 bg-black/50 md:hidden"
					onClick={() => setIsMobileOpen(false)}
				/>
			)}

			{/* Sidebar: drawer on mobile, in-flow column on desktop */}
			<aside
				className={`
					absolute inset-y-0 left-0 z-50 w-64 border-r bg-white transition-all duration-300 ease-in-out
					${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
					md:static md:translate-x-0 md:shrink-0 ${isCollapsed ? "md:w-16" : "md:w-64"}
				`}
			>
				<div className="relative h-full flex flex-col">
					{/* Mobile close button */}
					<button
						onClick={() => setIsMobileOpen(false)}
						className="md:hidden self-end m-2 p-2 rounded-lg hover:bg-accent"
						aria-label="Close sidebar"
					>
						<X size={18} />
					</button>

					<div className="flex-1 min-h-0 overflow-y-auto">
						<Sidebar
							isCollapsed={isCollapsed && !isMobileOpen}
							onNavigate={() => setIsMobileOpen(false)}
						/>
					</div>

					{/* Toggle Arrow Button (desktop collapse) */}
					<button
						onClick={() => setIsCollapsed((c) => !c)}
						className="hidden md:flex absolute -right-3 top-6 z-50 w-6 h-6 rounded-full bg-white border shadow items-center justify-center"
						aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
					>
						{isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
					</button>
				</div>
			</aside>

			{/* Main content column */}
			<div className="flex flex-1 min-w-0 flex-col">
				{/* Mobile top bar with menu toggle */}
				<div className="md:hidden shrink-0 flex items-center h-12 px-4 border-b bg-white">
					<button
						onClick={() => setIsMobileOpen(true)}
						className="flex items-center gap-2 text-sm font-medium"
						aria-label="Open sidebar"
					>
						<Menu size={20} />
						Menu
					</button>
				</div>

				<main ref={mainRef} className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden p-4 md:p-6 bg-background">
					{children}
				</main>
			</div>
		</div>
	);
}
