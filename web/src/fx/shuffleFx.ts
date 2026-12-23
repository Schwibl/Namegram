import { prefersReducedMotion } from "./motion";
import { playShuffleMemes } from "./memeFx";
import { spawnBurst, spawnSparks } from "./particles";
import type { BoardCat } from "../sentence";

const CAT_COLOR: Record<BoardCat, string> = {
  noun: "#FF6B2C",
  verb: "#00D4B8",
  adj: "#FFD22B",
  prep: "#84A6FF",
};

const ALL_COLORS = ["#FF6B2C", "#00D4B8", "#FFD22B", "#84A6FF", "#F6F3EA"];
const WAVE: BoardCat[] = ["noun", "verb", "prep", "adj"];

let generation = 0;
let timers: number[] = [];

function later(fn: () => void, ms: number, gen: number): void {
  const id = window.setTimeout(() => {
    if (generation === gen) fn();
  }, ms);
  timers.push(id);
}

export function cancelShuffleFx(): void {
  generation += 1;
  timers.forEach((id) => window.clearTimeout(id));
  timers = [];
  document.querySelectorAll(".shuffle-ring").forEach((node) => node.remove());
  document.querySelectorAll(".is-deal, .is-flash, .is-grid-shake, .is-burst").forEach((node) => {
    node.classList.remove("is-deal", "is-flash", "is-grid-shake", "is-burst");
  });
}

function originOf(node: HTMLElement): { x: number; y: number } {
  const rect = node.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

function ring(x: number, y: number, color: string, delay: number, size: number): void {
  const layer = document.querySelector(".fx-layer");
  if (!layer) return;
  const el = document.createElement("div");
  el.className = "shuffle-ring";
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.borderColor = color;
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.style.animationDelay = `${delay}ms`;
  layer.appendChild(el);
  window.setTimeout(() => el.remove(), 780 + delay);
}

function flashCard(cat: BoardCat): void {
  const card = document.querySelector(`.cat-card[data-cat="${cat}"]`);
  if (!card) return;
  card.classList.add("is-flash");
  window.setTimeout(() => card.classList.remove("is-flash"), 120);
}

export function playCardShuffle(button: HTMLElement, cat: BoardCat): void {
  cancelShuffleFx();
  const gen = generation;
  button.classList.add("is-burst");
  later(() => button.classList.remove("is-burst"), 320, gen);
  if (prefersReducedMotion()) {
    flashCard(cat);
    return;
  }
  const { x, y } = originOf(button);
  ring(x, y, CAT_COLOR[cat], 0, 72);
  spawnSparks(x, y, CAT_COLOR[cat], 16);
  playShuffleMemes(x, y, false);
  const card = button.closest(".cat-card");
  card?.classList.add("is-grid-shake");
  later(() => card?.classList.remove("is-grid-shake"), 180, gen);
}

export function playAllShuffle(button: HTMLElement): void {
  cancelShuffleFx();
  const gen = generation;
  button.classList.add("is-burst");
  later(() => button.classList.remove("is-burst"), 420, gen);
  if (prefersReducedMotion()) {
    WAVE.forEach((cat) => flashCard(cat));
    return;
  }
  const { x, y } = originOf(button);
  ALL_COLORS.forEach((color, index) => ring(x, y, color, index * 40, 88 + index * 18));
  spawnBurst(x, y, ALL_COLORS, 56);
  playShuffleMemes(x, y, true);
  document.querySelectorAll<HTMLElement>(".cat-card").forEach((card) => {
    const cat = card.dataset.cat as BoardCat | undefined;
    if (!cat) return;
    const rect = card.getBoundingClientRect();
    spawnSparks(rect.left + rect.width / 2, rect.top + rect.height / 2, CAT_COLOR[cat], 12);
  });
  const grid = document.querySelector(".cards-grid");
  grid?.classList.add("is-grid-shake");
  later(() => grid?.classList.remove("is-grid-shake"), 180, gen);
  WAVE.forEach((cat, index) => {
    later(() => flashCard(cat), index * 20, gen);
  });
}
