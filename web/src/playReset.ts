import { emptyQueries, type CardQueries, type Placed } from "./sentence";
import type { MorphTarget } from "./types";

export type ClearedPlay = {
  placed: Placed[];
  draft: string;
  queries: CardQueries;
  target: MorphTarget | undefined;
  error: string;
  editing: boolean;
};

export function clearedPlay(): ClearedPlay {
  return {
    placed: [],
    draft: "",
    queries: emptyQueries(),
    target: undefined,
    error: "",
    editing: false,
  };
}

export function finaleOpen(complete: boolean, editing: boolean): boolean {
  return complete && !editing;
}

export function trayPickPoint(tray: HTMLElement | null): { x: number; y: number } {
  const rect = tray?.getBoundingClientRect();
  if (!rect) return { x: window.innerWidth / 2, y: 140 };
  return { x: rect.left + rect.width / 2, y: rect.top + Math.min(40, rect.height / 2) };
}
