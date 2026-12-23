import type { BoardCat } from "./sentence";
import type { WordGroup, WordsResponse } from "./types";

export const PAGE_SIZE = 120;

export type CardLoad = {
  loading: boolean;
  error: boolean;
};

export function groupKey(cat: BoardCat): keyof WordsResponse["groups"] {
  if (cat === "noun") return "nouns";
  if (cat === "verb") return "verbs";
  if (cat === "adj") return "adjectives";
  return "prepositions";
}

export function mergeGroup(current: WordGroup, next: WordGroup): WordGroup {
  const seen = new Set(current.items.map((item) => `${item.text}::${item.lemma}`));
  const items = current.items.concat(next.items.filter((item) => !seen.has(`${item.text}::${item.lemma}`)));
  return { ...next, items, offset: 0 };
}

export function replaceGroup(words: WordsResponse, cat: BoardCat, group: WordGroup): WordsResponse {
  return {
    ...words,
    groups: { ...words.groups, [groupKey(cat)]: group },
    totals: { ...words.totals, [groupKey(cat)]: group.total },
  };
}
