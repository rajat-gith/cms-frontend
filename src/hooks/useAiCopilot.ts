"use client";

import { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";
import { toast } from "sonner";
import axios from "@/lib/axios";
import type {
	AiCopilotAnswer,
	AiCopilotCredentials,
	AiCopilotMessage,
	AiCopilotStatus,
} from "@/types/ai-copilot.type";

const errorMessage = (err: any, fallback: string): string =>
	err?.response?.data?.error ||
	err?.response?.data?.message ||
	(err?.code === "ECONNABORTED" ? "The request timed out." : null) ||
	fallback;

const credentialHeaders = (c: AiCopilotCredentials) => ({
	"X-API-Key": c.apiKey,
	"X-API-Secret": c.apiSecret,
});

let messageCounter = 0;
const nextId = () => `${Date.now()}-${messageCounter++}`;

/**
 * Talks to the backend's /ai-copilot routes.
 *
 * /status uses the dashboard login. /ask and /sync need an API key + secret,
 * which the user pastes in. They're held in React state only (never stored),
 * so they're gone on refresh.
 */
export function useAiCopilot() {
	const [status, setStatus] = useState<AiCopilotStatus | null>(null);
	const [statusLoading, setStatusLoading] = useState(true);
	const [statusError, setStatusError] = useState<string | null>(null);

	const [credentials, setCredentials] = useState<AiCopilotCredentials | null>(
		null,
	);

	const [syncing, setSyncing] = useState(false);
	const [asking, setAsking] = useState(false);
	const [messages, setMessages] = useState<AiCopilotMessage[]>([]);

	const fetchStatus = useCallback(async () => {
		setStatusLoading(true);
		setStatusError(null);
		try {
			const res = await axios.get("/ai-copilot/status", {
				headers: { Authorization: `Bearer ${Cookies.get("token")}` },
			});
			setStatus(res.data?.data ?? null);
		} catch (err) {
			setStatusError(errorMessage(err, "Failed to load AI Copilot status"));
		} finally {
			setStatusLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchStatus();
	}, [fetchStatus]);

	const sync = useCallback(async () => {
		if (!credentials) {
			toast.error("Enter your API key and secret first.");
			return;
		}
		setSyncing(true);
		try {
			await axios.post(
				"/ai-copilot/sync",
				{},
				{ headers: credentialHeaders(credentials) },
			);
			toast.success("Profile synced. The copilot now has your latest data.");
		} catch (err: any) {
			if (err?.response?.status === 401) setCredentials(null);
			toast.error(errorMessage(err, "Failed to sync profile data"));
		} finally {
			setSyncing(false);
			fetchStatus();
		}
	}, [credentials, fetchStatus]);

	const ask = useCallback(
		async (question: string) => {
			const trimmed = question.trim();
			if (!trimmed || !credentials) return;

			setMessages((m) => [...m, { id: nextId(), role: "user", text: trimmed }]);
			setAsking(true);
			try {
				const res = await axios.post(
					"/ai-copilot/ask",
					{ question: trimmed },
					{ headers: credentialHeaders(credentials) },
				);
				const result: AiCopilotAnswer = res.data?.data;
				setMessages((m) => [
					...m,
					{ id: nextId(), role: "assistant", result },
				]);
			} catch (err: any) {
				if (err?.response?.status === 401) setCredentials(null);
				setMessages((m) => [
					...m,
					{
						id: nextId(),
						role: "error",
						text: errorMessage(err, "Failed to get an answer right now"),
					},
				]);
			} finally {
				setAsking(false);
			}
		},
		[credentials],
	);

	const clearChat = useCallback(() => setMessages([]), []);

	return {
		status,
		statusLoading,
		statusError,
		fetchStatus,
		credentials,
		setCredentials,
		syncing,
		sync,
		asking,
		ask,
		messages,
		clearChat,
	};
}
