import { foldChar } from "./letters";
import type { Lang } from "./types";

export function sanitizeFilter(value: string, lang: Lang): string {
  let out = "";
  for (const ch of value) {
    if (foldChar(ch, lang)) out += ch;
  }
  return out;
}

export function insertedCount(previous: string, next: string): number {
  if (next.length <= previous.length) return 0;
  return next.length - previous.length;
}

export function pasteFilter(
  value: string,
  start: number,
  end: number,
  pasted: string,
  lang: Lang,
): { next: string; caret: number } {
  const from = Math.max(0, Math.min(start, value.length));
  const to = Math.max(from, Math.min(end, value.length));
  const inserted = sanitizeFilter(pasted, lang);
  const next = sanitizeFilter(`${value.slice(0, from)}${inserted}${value.slice(to)}`, lang);
  return { next, caret: from + inserted.length };
}
