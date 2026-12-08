export interface AiCopilotStatus {
	lastIngestedAt: string | null;
	lastIngestStats: Record<string, unknown> | null;
	lastError: string | null;
	updatedAt: string | null;
	canSync: boolean;
	nextSyncAvailableAt: string | null;
	cooldownMs: number;
}

export interface AiCopilotSource {
	section?: string | null;
	title?: string | null;
	snippet: string;
	relevance_score: number;
}

export interface AiCopilotAnswer {
	answer: string;
	sources: AiCopilotSource[];
	/** "grounded" or "low_confidence" */
	confidence: string;
	context_mode?: string | null;
}

export interface AiCopilotCredentials {
	apiKey: string;
	apiSecret: string;
}

export type AiCopilotMessage =
	| { id: string; role: "user"; text: string }
	| { id: string; role: "assistant"; result: AiCopilotAnswer }
	| { id: string; role: "error"; text: string };
