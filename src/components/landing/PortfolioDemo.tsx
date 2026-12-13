"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const PANEL =
	"flex min-w-0 flex-col rounded-xl border bg-card p-5 text-card-foreground";

function PanelHeading({ step, children }: { step: number; children: string }) {
	return (
		<h3 className="mb-4 flex items-center gap-2.5 font-semibold">
			<span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
				{step}
			</span>
			{children}
		</h3>
	);
}

/** A value in the JSON panel that follows what's typed in the form. */
function JsonValue({ children }: { children: string }) {
	return (
		<span className="font-medium text-indigo-700 dark:text-indigo-300">
			{JSON.stringify(children)}
		</span>
	);
}

/**
 * Shows what the product does by letting visitors do it: edit a project and
 * see the API response and the website change. Nothing is saved or sent.
 */
export function PortfolioDemo() {
	const [title, setTitle] = useState("Weather App");
	const [role, setRole] = useState("Frontend developer");
	const [techInput, setTechInput] = useState("React, Node.js");

	const technologies = techInput
		.split(",")
		.map((tech) => tech.trim())
		.filter(Boolean);

	return (
		<div className="grid gap-4 lg:grid-cols-3">
			<div className={PANEL}>
				<PanelHeading step={1}>You fill in a form</PanelHeading>
				<div className="space-y-4">
					<div className="space-y-1.5">
						<Label htmlFor="demo-title">Project title</Label>
						<Input
							id="demo-title"
							value={title}
							maxLength={60}
							onChange={(e) => setTitle(e.target.value)}
						/>
					</div>
					<div className="space-y-1.5">
						<Label htmlFor="demo-role">Your role</Label>
						<Input
							id="demo-role"
							value={role}
							maxLength={60}
							onChange={(e) => setRole(e.target.value)}
						/>
					</div>
					<div className="space-y-1.5">
						<Label htmlFor="demo-tech">
							Technologies, separated by commas
						</Label>
						<Input
							id="demo-tech"
							value={techInput}
							maxLength={80}
							onChange={(e) => setTechInput(e.target.value)}
						/>
					</div>
				</div>
			</div>

			<div className={PANEL}>
				<PanelHeading step={2}>The API serves it</PanelHeading>
				<p className="mb-3 font-mono text-sm text-muted-foreground">
					GET /public/project
				</p>
				<pre className="flex-1 whitespace-pre-wrap break-words rounded-lg bg-muted p-4 font-mono text-sm leading-relaxed">
					{"{\n"}
					{'  "data": [{\n'}
					{'    "title": '}
					<JsonValue>{title}</JsonValue>
					{",\n"}
					{'    "role": '}
					<JsonValue>{role}</JsonValue>
					{",\n"}
					{'    "technologies": [\n      '}
					{technologies.map((tech, index) => (
						<span key={index}>
							{index > 0 && ", "}
							<JsonValue>{tech}</JsonValue>
						</span>
					))}
					{"\n    ],\n"}
					{"    …\n"}
					{"  }]\n"}
					{"}"}
				</pre>
			</div>

			<div className={PANEL}>
				<PanelHeading step={3}>Your website shows it</PanelHeading>
				<div className="flex-1 overflow-hidden rounded-lg border bg-background">
					<p className="border-b bg-muted px-4 py-2 text-sm text-muted-foreground">
						your-website.com
					</p>
					<div className="space-y-3 p-5">
						<p className="text-sm text-muted-foreground">My work</p>
						<div>
							<p className="break-words text-xl font-bold">
								{title.trim() || "Untitled project"}
							</p>
							<p className="break-words text-muted-foreground">
								{role}
							</p>
						</div>
						<ul className="flex flex-wrap gap-2">
							{technologies.map((tech, index) => (
								<li
									key={index}
									className="break-all rounded-md bg-indigo-100 px-2 py-1 text-sm text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
								>
									{tech}
								</li>
							))}
						</ul>
					</div>
				</div>
			</div>
		</div>
	);
}
