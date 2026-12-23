export type Cat = "noun" | "verb" | "adj" | "morph" | "typed";

export type Placed = {
  text: string;
  cat: Cat;
};

export function usedText(placed: Placed[], draft: string): string {
  const words = placed.map((item) => item.text).join(" ");
  if (!draft) return words;
  return words ? `${words} ${draft}` : draft;
}

export function displayWord(word: string, lang: "en" | "ru"): string {
  return lang === "en" ? word.toUpperCase() : word.toUpperCase();
}
