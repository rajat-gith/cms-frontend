"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { RefreshCw, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AiCopilotStatus } from "@/types/ai-copilot.type";

interface Props {
	status: AiCopilotStatus | null;
	loading: boolean;
	error: string | null;
	syncing: boolean;
	hasCredentials: boolean;
	onSync: () => void;
	onRetry: () => void;
}

const formatRemaining = (ms: number) => {
	const total = Math.ceil(ms / 1000);
	const m = Math.floor(total / 60);
	const s = total % 60;
	return m > 0 ? `${m}m ${s.toString().padStart(2, "0")}s` : `${s}s`;
};

export function AiCopilotStatusCard({
	status,
	loading,
	error,
	syncing,
	hasCredentials,
	onSync,
	onRetry,
}: Props) {
	// Tick once a second so the cooldown countdown stays live.
	const [now, setNow] = useState(() => Date.now());
	const nextAt = status?.nextSyncAvailableAt
		? new Date(status.nextSyncAvailableAt).getTime()
		: null;
	const remainingMs = nextAt ? Math.max(0, nextAt - now) : 0;

	useEffect(() => {
		if (!remainingMs) return;
		const t = setInterval(() => setNow(Date.now()), 1000);
		return () => clearInterval(t);
	}, [remainingMs]);

	const onCooldown = remainingMs > 0;

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-lg">Profile sync</CardTitle>
			</CardHeader>
			<CardContent className="space-y-4">
				{loading && !status ? (
					<p className="text-sm text-muted-foreground">Loading status...</p>
				) : error ? (
					<div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
						<p className="text-sm text-destructive">{error}</p>
						<Button variant="outline" size="sm" onClick={onRetry}>
							Retry
						</Button>
					</div>
				) : (
					<>
						<div className="space-y-2 text-sm">
							<div className="flex items-start gap-2">
								{status?.lastIngestedAt ? (
									<CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
								) : (
									<AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
								)}
								<span>
									{status?.lastIngestedAt
										? `Last synced ${format(new Date(status.lastIngestedAt), "d MMM yyyy, h:mm a")}`
										: "Never synced. Sync once so the copilot can answer questions about your profile."}
								</span>
							</div>
							{status?.lastError && (
								<div className="flex items-start gap-2 text-destructive">
									<AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
									<span className="break-words">
										Last sync failed: {status.lastError}
									</span>
								</div>
							)}
							{onCooldown && (
								<div className="flex items-center gap-2 text-muted-foreground">
									<Clock className="h-4 w-4 shrink-0" />
									<span>Next sync available in {formatRemaining(remainingMs)}</span>
								</div>
							)}
						</div>

						<Button
							onClick={onSync}
							disabled={!hasCredentials || syncing || onCooldown}
							className="cursor-pointer w-full sm:w-auto"
						>
							<RefreshCw
								className={`h-4 w-4 mr-2 ${syncing ? "animate-spin" : ""}`}
							/>
							{syncing ? "Syncing..." : "Sync profile data"}
						</Button>
						{!hasCredentials && (
							<p className="text-xs text-muted-foreground">
								Connect with your API key below to enable syncing.
							</p>
						)}
					</>
				)}
			</CardContent>
		</Card>
	);
}
