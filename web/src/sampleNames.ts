import enNames from "./sampleNamesEn.json";
import ruNames from "./sampleNamesRu.json";
import type { Lang } from "./types";

export function pickSampleName(lang: Lang, avoid = ""): string {
  const names = lang === "ru" ? ruNames : enNames;
  const pool = avoid && names.length >= 2 ? names.filter((name) => name !== avoid) : names;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index] ?? (lang === "ru" ? "Анастасия Ложечкина" : "Anastasia Dribblespoon-Tuesday");
}

export function namePrompt(prefix: string, sample: string): string {
  return `${prefix}${sample}`;
}
