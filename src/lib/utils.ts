// lib/utils.ts
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Plain text of an HTML string, e.g. for previews and search. */
export function htmlToText(html: string): string {
  // The server has no DOMParser; content only loads in the browser anyway
  if (typeof window === "undefined") return "";

  // Keep words apart where one block ends and the next begins
  const spaced = html.replace(/<\/(p|h[1-6]|li|blockquote|pre)>|<br\s*\/?>/gi, "$& ");
  const text = new DOMParser().parseFromString(spaced, "text/html").body.textContent ?? "";
  return text.replace(/\s+/g, " ").trim();
}

export function cn(...inputs: any[]) {
	return twMerge(clsx(inputs));
}
