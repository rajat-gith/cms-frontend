"use client";

import React from "react";

/**
 * Minimal Markdown renderer for copilot answers.
 *
 * The copilot prompt allows bold and bullet lists; this also handles what
 * LLMs tend to slip in anyway: numbered lists, one level of nesting, italics,
 * inline code and links. Everything is built as React elements (never raw
 * HTML), so model output can't inject markup.
 */

type ListItem = { text: string; children: ListBlock | null };
type ListBlock = { ordered: boolean; items: ListItem[] };
type Block =
	| { kind: "p"; lines: string[] }
	| { kind: "list"; list: ListBlock };

const BULLET = /^(\s*)(?:[-*•]|\d+[.)])\s+(.*)$/;
const ORDERED = /^\s*\d+[.)]\s+/;

const indentOf = (line: string) => line.match(/^\s*/)![0].replace(/\t/g, "  ").length;

function parseBlocks(src: string): Block[] {
	const lines = src.replace(/\r\n?/g, "\n").split("\n");
	const blocks: Block[] = [];
	let para: string[] = [];

	const flushPara = () => {
		if (para.length) blocks.push({ kind: "p", lines: para });
		para = [];
	};

	let i = 0;
	while (i < lines.length) {
		const line = lines[i];
		if (!line.trim()) {
			flushPara();
			i++;
			continue;
		}
		if (/^\s*#{1,6}\s+/.test(line)) {
			// The prompt forbids headings, but models still emit them:
			// show one as a bold line of its own.
			flushPara();
			blocks.push({
				kind: "p",
				lines: [`**${line.replace(/^\s*#{1,6}\s+/, "").replace(/\*\*/g, "").trim()}**`],
			});
			i++;
			continue;
		}
		if (!BULLET.test(line)) {
			para.push(line.trim());
			i++;
			continue;
		}

		flushPara();
		const baseIndent = indentOf(line);
		const list: ListBlock = { ordered: ORDERED.test(line), items: [] };
		let nested: ListBlock | null = null;

		while (i < lines.length) {
			const l = lines[i];
			if (!l.trim()) {
				// A blank line ends the list unless another bullet follows.
				if (i + 1 < lines.length && BULLET.test(lines[i + 1])) {
					i++;
					continue;
				}
				break;
			}
			const m = l.match(BULLET);
			// A top-level bullet of the other kind (- vs 1.) starts a new list.
			if (
				m &&
				indentOf(l) <= baseIndent &&
				ORDERED.test(l) !== list.ordered
			) {
				break;
			}
			if (m) {
				const text = m[2].trim();
				if (indentOf(l) > baseIndent && list.items.length) {
					const parent = list.items[list.items.length - 1];
					if (!parent.children) {
						nested = { ordered: ORDERED.test(l), items: [] };
						parent.children = nested;
					}
					parent.children.items.push({ text, children: null });
				} else {
					nested = null;
					list.items.push({ text, children: null });
				}
			} else if (list.items.length) {
				// Wrapped continuation line of the previous item.
				const target = nested?.items.length
					? nested.items[nested.items.length - 1]
					: list.items[list.items.length - 1];
				target.text += " " + l.trim();
			} else {
				break;
			}
			i++;
		}
		blocks.push({ kind: "list", list });
	}
	flushPara();
	return blocks;
}

// No lookbehind: older iOS Safari (< 16.4) can't parse it. For italics the
// preceding character is captured instead (groups 7 and 9) and re-emitted.
const INLINE =
	/\*\*([^*]+?)\*\*|__([^_]+?)__|`([^`]+?)`|\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)|(^|[^*\w])\*([^*\s][^*]*?)\*(?![*\w])|(^|[^_\w])_([^_\s][^_]*?)_(?![_\w])/g;

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
	const out: React.ReactNode[] = [];
	let last = 0;
	let n = 0;
	for (const m of text.matchAll(INLINE)) {
		const idx = m.index ?? 0;
		if (idx > last) out.push(text.slice(last, idx));
		const key = `${keyPrefix}-${n++}`;
		if (m[1] !== undefined || m[2] !== undefined) {
			out.push(
				<strong key={key} className="font-semibold">
					{renderInline(m[1] ?? m[2], key)}
				</strong>,
			);
		} else if (m[3] !== undefined) {
			out.push(
				<code key={key} className="bg-muted px-1 py-0.5 rounded text-[0.85em]">
					{m[3]}
				</code>,
			);
		} else if (m[4] !== undefined) {
			out.push(
				<a
					key={key}
					href={m[5]}
					target="_blank"
					rel="noopener noreferrer"
					className="underline underline-offset-2 break-all"
				>
					{m[4]}
				</a>,
			);
		} else {
			const prefix = m[6] ?? m[8] ?? "";
			if (prefix) out.push(prefix);
			out.push(<em key={key}>{m[7] ?? m[9]}</em>);
		}
		last = idx + m[0].length;
	}
	if (last < text.length) out.push(text.slice(last));
	return out;
}

function renderList(list: ListBlock, key: string, nested = false): React.ReactNode {
	const Tag = list.ordered ? "ol" : "ul";
	return (
		<Tag
			key={key}
			className={`${list.ordered ? "list-decimal" : "list-disc"} pl-5 space-y-1 ${
				nested ? "mt-1" : ""
			} marker:text-muted-foreground`}
		>
			{list.items.map((item, i) => (
				<li key={i} className="pl-0.5">
					{renderInline(item.text, `${key}-${i}`)}
					{item.children && renderList(item.children, `${key}-${i}-c`, true)}
				</li>
			))}
		</Tag>
	);
}

export function ChatMarkdown({ text }: { text: string }) {
	const blocks = parseBlocks(text ?? "");
	return (
		<div className="text-sm leading-relaxed space-y-2 break-words">
			{blocks.map((b, i) =>
				b.kind === "p" ? (
					<p key={i}>
						{b.lines.map((line, j) => (
							<React.Fragment key={j}>
								{j > 0 && <br />}
								{renderInline(line, `p${i}-${j}`)}
							</React.Fragment>
						))}
					</p>
				) : (
					renderList(b.list, `l${i}`)
				),
			)}
		</div>
	);
}
