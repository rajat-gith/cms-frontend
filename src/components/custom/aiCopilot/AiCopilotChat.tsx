"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Bot, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AiCopilotAnswer, AiCopilotMessage } from "@/types/ai-copilot.type";
import { ChatMarkdown } from "./ChatMarkdown";

interface Props {
	messages: AiCopilotMessage[];
	asking: boolean;
	disabled: boolean;
	onAsk: (question: string) => void;
	onClear: () => void;
}

const SUGGESTIONS = [
	"Summarize my experience in two sentences",
	"What projects have I built?",
	"What are my strongest skills?",
];

function AnswerBubble({ result }: { result: AiCopilotAnswer }) {
	const [showSources, setShowSources] = useState(false);
	const lowConfidence = result.confidence === "low_confidence";

	return (
		<div className="space-y-2">
			<ChatMarkdown text={result.answer} />
			<div className="flex flex-wrap items-center gap-2">
				{lowConfidence && (
					<Badge variant="outline" className="text-xs">
						Low confidence
					</Badge>
				)}
				{result.sources?.length > 0 && (
					<button
						type="button"
						onClick={() => setShowSources((s) => !s)}
						className="text-xs text-muted-foreground underline cursor-pointer"
					>
						{showSources ? "Hide" : "Show"} {result.sources.length} source
						{result.sources.length === 1 ? "" : "s"}
					</button>
				)}
			</div>
			{showSources && (
				<ul className="space-y-2">
					{result.sources.map((s, i) => (
						<li key={i} className="border rounded-md p-2 text-xs bg-background">
							<div className="font-medium mb-1">
								{[s.section, s.title].filter(Boolean).join(" · ") || "Source"}
							</div>
							<p className="text-muted-foreground whitespace-pre-line break-words line-clamp-4">
								{s.snippet}
							</p>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}

export function AiCopilotChat({
	messages,
	asking,
	disabled,
	onAsk,
	onClear,
}: Props) {
	const [question, setQuestion] = useState("");
	const endRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
	}, [messages, asking]);

	const submit = (text: string) => {
		if (!text.trim() || asking || disabled) return;
		onAsk(text);
		setQuestion("");
	};

	return (
		<Card>
			<CardHeader className="flex flex-row items-center justify-between gap-2">
				<CardTitle className="text-lg">Try it out</CardTitle>
				{messages.length > 0 && (
					<Button
						variant="ghost"
						size="sm"
						onClick={onClear}
						className="cursor-pointer"
					>
						<Trash2 className="h-4 w-4 mr-1" />
						Clear
					</Button>
				)}
			</CardHeader>
			<CardContent className="space-y-4">
				<p className="text-sm text-muted-foreground">
					Ask a question the way a visitor to your portfolio would. Answers come
					only from your synced profile data.
				</p>

				<div className="border rounded-lg p-3 space-y-3 max-h-[55dvh] min-h-[160px] overflow-y-auto bg-muted/30">
					{messages.length === 0 && !asking && (
						<div className="flex flex-col items-center justify-center text-center gap-3 py-6">
							<Bot className="h-8 w-8 text-muted-foreground" />
							<div className="flex flex-wrap justify-center gap-2">
								{SUGGESTIONS.map((s) => (
									<Button
										key={s}
										variant="outline"
										size="sm"
										disabled={disabled}
										onClick={() => submit(s)}
										className="cursor-pointer h-auto whitespace-normal text-left"
									>
										{s}
									</Button>
								))}
							</div>
						</div>
					)}

					{messages.map((m) =>
						m.role === "user" ? (
							<div key={m.id} className="flex justify-end">
								<div className="max-w-[85%] rounded-lg px-3 py-2 bg-primary text-primary-foreground text-sm whitespace-pre-line break-words">
									{m.text}
								</div>
							</div>
						) : m.role === "assistant" ? (
							<div key={m.id} className="flex justify-start">
								<div className="max-w-[85%] rounded-lg px-3 py-2 border bg-card">
									<AnswerBubble result={m.result} />
								</div>
							</div>
						) : (
							<div key={m.id} className="flex justify-start">
								<div className="max-w-[85%] rounded-lg px-3 py-2 border border-destructive/30 bg-destructive/10 text-destructive text-sm">
									{m.text}
								</div>
							</div>
						),
					)}

					{asking && (
						<div className="flex justify-start">
							<div className="rounded-lg px-3 py-2 border bg-card text-sm text-muted-foreground animate-pulse">
								Thinking...
							</div>
						</div>
					)}
					<div ref={endRef} />
				</div>

				<form
					onSubmit={(e) => {
						e.preventDefault();
						submit(question);
					}}
					className="flex flex-col sm:flex-row gap-2"
				>
					<Textarea
						value={question}
						onChange={(e) => setQuestion(e.target.value)}
						onKeyDown={(e) => {
							// Enter sends, Shift+Enter adds a new line.
							if (e.key === "Enter" && !e.shiftKey) {
								e.preventDefault();
								submit(question);
							}
						}}
						placeholder={
							disabled
								? "Connect with your API key to ask questions"
								: "Ask about your profile... (Shift+Enter for a new line)"
						}
						disabled={disabled}
						maxLength={2000}
						rows={2}
						className="flex-1 resize-none"
					/>
					<Button
						type="submit"
						disabled={disabled || asking || !question.trim()}
						className="cursor-pointer w-full sm:w-auto sm:self-end"
					>
						<Send className="h-4 w-4 mr-2" />
						Ask
					</Button>
				</form>
			</CardContent>
		</Card>
	);
}
