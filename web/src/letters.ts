import type { Lang, LetterTile } from "./types";

const EN = "abcdefghijklmnopqrstuvwxyz";
const RU = "абвгдежзийклмнопрстуфхцчшщъыьэюя";

export function foldChar(ch: string, lang: Lang): string | null {
  const lower = ch.toLowerCase();
  if (lang === "en") {
    return EN.includes(lower) ? lower : null;
  }
  const mapped = lower === "ё" ? "е" : lower;
  return RU.includes(mapped) ? mapped : null;
}

export function isSeparator(ch: string): boolean {
  return /\s/.test(ch) || /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~«»„“”’‘…№\u2010-\u2015]/.test(ch);
}

export function normalizeLetters(text: string, lang: Lang): string[] {
  const out: string[] = [];
  for (const ch of text) {
    const folded = foldChar(ch, lang);
    if (folded) out.push(folded);
  }
  return out;
}

export function yoFolded(text: string, lang: Lang): boolean {
  return lang === "ru" && /[ёЁ]/.test(text);
}

export function tilesFromName(name: string, lang: Lang): LetterTile[] {
  const order: string[] = [];
  const totals = new Map<string, number>();
  for (const letter of normalizeLetters(name, lang)) {
    if (!totals.has(letter)) order.push(letter);
    totals.set(letter, (totals.get(letter) ?? 0) + 1);
  }
  return order.map((letter) => ({
    letter,
    total: totals.get(letter) ?? 0,
    left: totals.get(letter) ?? 0,
  }));
}

export function applyUsed(name: string, usedText: string, lang: Lang): {
  tiles: LetterTile[];
  valid: boolean;
  remainingLetters: number;
  totalLetters: number;
} {
  const tiles = tilesFromName(name, lang).map((tile) => ({ ...tile }));
  const index = new Map(tiles.map((tile, i) => [tile.letter, i]));
  let valid = tiles.length > 0;
  for (const ch of usedText) {
    if (isSeparator(ch)) continue;
    const folded = foldChar(ch, lang);
    if (!folded) {
      valid = false;
      continue;
    }
    const slot = index.get(folded);
    if (slot === undefined || tiles[slot].left <= 0) {
      valid = false;
      if (slot !== undefined) tiles[slot].left = 0;
      continue;
    }
    tiles[slot].left -= 1;
  }
  const remainingLetters = tiles.reduce((sum, tile) => sum + tile.left, 0);
  const totalLetters = tiles.reduce((sum, tile) => sum + tile.total, 0);
  return { tiles, valid, remainingLetters, totalLetters };
}

export function filterIncoming(name: string, usedText: string, incoming: string, lang: Lang): {
  accepted: string;
  blocked: boolean;
  blockedChar: string | null;
} {
  let accepted = "";
  let blocked = false;
  let blockedChar: string | null = null;
  let cursor = usedText;
  for (const ch of incoming) {
    if (isSeparator(ch) || ch === " ") {
      accepted += ch;
      cursor += ch;
      continue;
    }
    if (canPlace(name, cursor, ch, lang)) {
      accepted += ch;
      cursor += ch;
    } else {
      blocked = true;
      if (!blockedChar) blockedChar = foldChar(ch, lang) ?? ch;
    }
  }
  return { accepted, blocked, blockedChar };
}

export function blockReason(
  name: string,
  ch: string,
  lang: Lang,
): { letter: string; total: number; missing: boolean } {
  const folded = foldChar(ch, lang) ?? ch.toUpperCase();
  const tiles = tilesFromName(name, lang);
  const tile = tiles.find((item) => item.letter === folded);
  if (!tile) return { letter: folded.toUpperCase(), total: 0, missing: true };
  return { letter: folded.toUpperCase(), total: tile.total, missing: false };
}

function canPlace(name: string, usedText: string, ch: string, lang: Lang): boolean {
  return applyUsed(name, usedText + ch, lang).valid;
}

export function appendWord(sentence: string, word: string): string {
  const trimmed = sentence.trimEnd();
  return trimmed.length === 0 ? `${word} ` : `${trimmed} ${word} `;
}

