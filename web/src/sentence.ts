export type Cat = "noun" | "verb" | "adj" | "prep" | "morph" | "typed";

export type BoardCat = "noun" | "verb" | "adj" | "prep";

export type Placed = {
  text: string;
  cat: Cat;
};

export type CardQueries = Record<BoardCat, string>;

export function usedText(placed: Placed[], draft: string): string {
  const words = placed.map((item) => item.text).join(" ");
  if (!draft) return words;
  return words ? `${words} ${draft}` : draft;
}

export function displayWord(word: string, lang: "en" | "ru"): string {
  return lang === "en" ? word.toUpperCase() : word.toUpperCase();
}

export function emptyQueries(): CardQueries {
  return { noun: "", verb: "", adj: "", prep: "" };
}
