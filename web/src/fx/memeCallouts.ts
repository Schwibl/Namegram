import type { Lang } from "../types";
import { dismissCallouts, mount, pick, rand } from "./memeEngine";

const EN_CALLOUTS = [
  "NO SCOPE",
  "MLG",
  "360",
  "EZ",
  "W",
  "SHEESH",
  "FIRE",
  "OH BABY A TRIPLE",
  "MOM GET THE CAMERA",
  "GG EZ",
  "BASED",
];

const RU_CALLOUTS = ["ИМБА", "ТОП", "КРАСАВА", "ОГОНЬ", "БОМБА", "ШАФЛ БЕЗУМИЕ", "ВОТ ЭТО ДА", "ЛЕГЕНДА", "ПОБЕДА"];

export function fxLang(): Lang {
  return document.documentElement.lang === "ru" ? "ru" : "en";
}

export function calloutPool(lang: Lang = fxLang()): string[] {
  return lang === "ru" ? RU_CALLOUTS : EN_CALLOUTS;
}

export function spawnFinaleCallout(text: string, x: number, y: number, life = 900): void {
  dismissCallouts();
  spawnCallout(text, x, y, life, true);
}

export function spawnCallout(text: string, x: number, y: number, life = 1400, giant = false): void {
  const node = document.createElement("div");
  node.className = giant ? "mlg-callout is-giant" : "mlg-callout";
  node.textContent = text;
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  node.style.animationDuration = `${life}ms`;
  node.style.setProperty("--tilt", `${rand(-12, 10)}deg`);
  mount(node, life);
}

export function spawnRandomCallout(x: number, y: number, life = 1400): void {
  spawnCallout(pick(calloutPool()), x, y, life);
}

export function mixCallout(lang: Lang = fxLang()): string {
  return lang === "ru" ? "МИКС!" : "MIX!";
}

export function shuffleAllCallout(lang: Lang = fxLang()): string {
  return lang === "ru" ? "ШАФЛ БЕЗУМИЕ" : "MOM GET THE CAMERA";
}

export function finaleCallout(wave: 1 | 3 | 4, lang: Lang = fxLang()): string {
  if (wave === 1) return lang === "ru" ? "ВОТ ЭТО ДА" : "OH BABY A TRIPLE";
  if (wave === 3) return lang === "ru" ? "ЛЕГЕНДА" : "100% MLG";
  return lang === "ru" ? "ПОБЕДА" : "GG EZ";
}
