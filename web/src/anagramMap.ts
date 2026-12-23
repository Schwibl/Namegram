import { foldChar } from "./letters";
import type { Lang } from "./types";

export type Glyph = {
  ch: string;
  letter: boolean;
  folded: string | null;
};

export type LetterPair = {
  sourceIndex: number;
  destIndex: number;
  folded: string;
};

export type AnagramMap = {
  source: Glyph[];
  dest: Glyph[];
  pairs: LetterPair[];
};

export function glyphsOf(text: string, lang: Lang): Glyph[] {
  return [...text].map((ch) => {
    const folded = foldChar(ch, lang);
    return { ch, letter: folded !== null, folded };
  });
}

export function sentenceFromWords(words: string[]): string {
  return words.join(" ");
}

export type WordGroup = {
  start: number;
  end: number;
};

export function splitWords(glyphs: Glyph[]): WordGroup[] {
  const groups: WordGroup[] = [];
  let start = -1;
  glyphs.forEach((glyph, index) => {
    if (glyph.ch === " ") {
      if (start >= 0) groups.push({ start, end: index });
      start = -1;
      return;
    }
    if (start < 0) start = index;
  });
  if (start >= 0) groups.push({ start, end: glyphs.length });
  return groups;
}

export function mapAnagramLetters(name: string, sentence: string, lang: Lang): AnagramMap {
  const source = glyphsOf(name, lang);
  const dest = glyphsOf(sentence, lang);
  const unused = new Map<string, number[]>();
  source.forEach((glyph, index) => {
    if (!glyph.folded) return;
    const bucket = unused.get(glyph.folded) ?? [];
    bucket.push(index);
    unused.set(glyph.folded, bucket);
  });
  const pairs: LetterPair[] = [];
  dest.forEach((glyph, destIndex) => {
    if (!glyph.folded) return;
    const bucket = unused.get(glyph.folded);
    const sourceIndex = bucket?.shift();
    if (sourceIndex === undefined) return;
    pairs.push({ sourceIndex, destIndex, folded: glyph.folded });
  });
  return { source, dest, pairs };
}
