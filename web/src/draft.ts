import { filterIncoming } from "./letters";
import type { Lang } from "./types";

export function placedUsed(placed: { text: string }[]): string {
  return placed.map((item) => item.text).join(" ");
}

export function spliceDraft(draft: string, start: number, end: number, insert: string): string {
  const from = Math.max(0, Math.min(start, draft.length));
  const to = Math.max(from, Math.min(end, draft.length));
  return `${draft.slice(0, from)}${insert}${draft.slice(to)}`;
}

export function editDraft(
  name: string,
  placed: { text: string }[],
  candidate: string,
  lang: Lang,
): { draft: string; blocked: boolean; blockedChar: string | null } {
  const filtered = filterIncoming(name, placedUsed(placed), candidate, lang);
  return {
    draft: filtered.accepted,
    blocked: filtered.blocked,
    blockedChar: filtered.blockedChar,
  };
}

export function caretAfterEdit(candidate: string, accepted: string, caret: number): number {
  let kept = 0;
  let index = 0;
  for (const ch of candidate) {
    if (index >= caret) break;
    if (accepted[kept] === ch) kept += 1;
    index += 1;
  }
  return Math.min(kept, accepted.length);
}
