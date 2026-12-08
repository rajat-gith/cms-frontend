"use client";

import { useAiCopilot } from "@/hooks/useAiCopilot";
import { AiCopilotStatusCard } from "@/components/custom/aiCopilot/AiCopilotStatusCard";
import { AiCopilotCredentialsForm } from "@/components/custom/aiCopilot/AiCopilotCredentialsForm";
import { AiCopilotChat } from "@/components/custom/aiCopilot/AiCopilotChat";

export default function AiCopilotPage() {
	const {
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
	} = useAiCopilot();

	return (
		<div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
			<div className="space-y-1">
				<h2 className="text-2xl font-semibold">AI Copilot</h2>
				<p className="text-sm text-muted-foreground">
					An assistant that answers questions about your profile on your
					portfolio site. Sync your data, then test it here.
				</p>
			</div>

			<AiCopilotCredentialsForm
				credentials={credentials}
				onConnect={setCredentials}
				onDisconnect={() => setCredentials(null)}
			/>

			<AiCopilotStatusCard
				status={status}
				loading={statusLoading}
				error={statusError}
				syncing={syncing}
				hasCredentials={Boolean(credentials)}
				onSync={sync}
				onRetry={fetchStatus}
			/>

			<AiCopilotChat
				messages={messages}
				asking={asking}
				disabled={!credentials}
				onAsk={ask}
				onClear={clearChat}
			/>
		</div>
	);
}
