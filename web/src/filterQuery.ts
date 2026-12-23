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
