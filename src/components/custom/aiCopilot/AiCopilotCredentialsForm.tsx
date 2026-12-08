"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AiCopilotCredentials } from "@/types/ai-copilot.type";

interface Props {
	credentials: AiCopilotCredentials | null;
	onConnect: (c: AiCopilotCredentials) => void;
	onDisconnect: () => void;
}

export function AiCopilotCredentialsForm({
	credentials,
	onConnect,
	onDisconnect,
}: Props) {
	const [apiKey, setApiKey] = useState("");
	const [apiSecret, setApiSecret] = useState("");

	if (credentials) {
		return (
			<Card>
				<CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-6">
					<div className="flex items-center gap-2 text-sm min-w-0">
						<KeyRound className="h-4 w-4 shrink-0 text-muted-foreground" />
						<span className="truncate">
							Connected with key{" "}
							<code className="bg-muted px-1 rounded">
								{credentials.apiKey.slice(0, 8)}…
							</code>
						</span>
					</div>
					<Button
						variant="outline"
						size="sm"
						className="cursor-pointer"
						onClick={onDisconnect}
					>
						Disconnect
					</Button>
				</CardContent>
			</Card>
		);
	}

	const submit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!apiKey.trim() || !apiSecret.trim()) return;
		onConnect({ apiKey: apiKey.trim(), apiSecret: apiSecret.trim() });
		setApiSecret("");
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-lg">Connect</CardTitle>
			</CardHeader>
			<CardContent>
				<form onSubmit={submit} className="space-y-4">
					<p className="text-sm text-muted-foreground">
						The copilot uses the same API key your portfolio site uses. Paste a
						key and its secret from{" "}
						<Link href="/dashboard/generateApiKey" className="underline">
							Getting Started
						</Link>
						. They stay in this tab only and are cleared when you leave or
						refresh.
					</p>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="ai-api-key">API key</Label>
							<Input
								id="ai-api-key"
								value={apiKey}
								onChange={(e) => setApiKey(e.target.value)}
								autoComplete="off"
								spellCheck={false}
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="ai-api-secret">API secret</Label>
							<Input
								id="ai-api-secret"
								type="password"
								value={apiSecret}
								onChange={(e) => setApiSecret(e.target.value)}
								autoComplete="off"
							/>
						</div>
					</div>
					<Button
						type="submit"
						disabled={!apiKey.trim() || !apiSecret.trim()}
						className="cursor-pointer w-full sm:w-auto"
					>
						Connect
					</Button>
				</form>
			</CardContent>
		</Card>
	);
}
