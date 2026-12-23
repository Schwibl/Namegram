import { prefersReducedMotion } from "./motion";
import { spawnSparks } from "./particles";
import {
  FILTER_STICKERS,
  FINALE_STICKERS,
  LAUGH,
  PICK_STICKERS,
  SHUFFLE_ALL_STICKERS,
  SPIN_STICKERS,
} from "./vfxAssets";

const MAX_NODES = 28;
let active = 0;
let filterIndex = 0;
let lastFilterAt = 0;

function layer(): HTMLElement | null {
  return document.querySelector(".fx-layer");
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)] as T;
}

function mount(node: HTMLElement, life: number): void {
  const host = layer();
  if (!host || active >= MAX_NODES) return;
  active += 1;
  host.appendChild(node);
  const done = () => {
    if (!node.isConnected) return;
    node.remove();
    active = Math.max(0, active - 1);
  };
  node.addEventListener("animationend", done, { once: true });
  window.setTimeout(done, life);
}

function sticker(src: string, x: number, y: number, size: number, spin: boolean, life: number): void {
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  img.className = spin ? "meme-sticker is-spin" : "meme-sticker";
  img.style.left = `${x}px`;
  img.style.top = `${y}px`;
  img.style.width = `${size}px`;
  img.style.height = `${size}px`;
  img.style.setProperty("--dx", `${(Math.random() - 0.5) * 180}px`);
  img.style.setProperty("--dy", `${-40 - Math.random() * 120}px`);
  mount(img, life);
}

function hitmarker(x: number, y: number, size: number): void {
  const mark = document.createElement("div");
  mark.className = "hitmarker";
  mark.style.left = `${x}px`;
  mark.style.top = `${y}px`;
  mark.style.width = `${size}px`;
  mark.style.height = `${size}px`;
  mark.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  mount(mark, 420);
}

export function playPickMeme(x: number, y: number, color: string): void {
  if (prefersReducedMotion()) return;
  sticker(LAUGH, x, y, 72, false, 860);
  hitmarker(x, y, 36);
  sticker(pick(PICK_STICKERS), x - 28, y - 10, 48, false, 780);
  if (Math.random() > 0.35) sticker(pick(PICK_STICKERS), x + 30, y + 8, 44, false, 820);
  spawnSparks(x, y, color, 12);
}

export function playFilterMeme(input: HTMLElement): void {
  if (prefersReducedMotion()) return;
  const now = performance.now();
  if (now - lastFilterAt < 80) return;
  lastFilterAt = now;
  const rect = input.getBoundingClientRect();
  const x = rect.right - 8;
  const y = rect.top + 4;
  const src = FILTER_STICKERS[filterIndex % FILTER_STICKERS.length] as string;
  filterIndex += 1;
  sticker(src, x, y, 36, false, 420);
  hitmarker(x + 10, y + 8, 16);
  spawnSparks(x, y, "#F6F3EA", 4);
}

export function playShuffleMemes(x: number, y: number, big: boolean): void {
  if (prefersReducedMotion()) return;
  const pool = big ? SHUFFLE_ALL_STICKERS : SPIN_STICKERS;
  const count = big ? 12 : 3;
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count;
    sticker(pick(pool), x + Math.cos(angle) * 36, y + Math.sin(angle) * 28, big ? 64 : 48, true, 900);
  }
  hitmarker(x, y, big ? 54 : 28);
  if (big) sticker(LAUGH, x, y, 96, false, 900);
}

export function playFinaleMemes(): void {
  if (prefersReducedMotion()) return;
  const x = window.innerWidth / 2;
  const y = window.innerHeight / 2;
  sticker(LAUGH, x, y, 180, false, 1600);
  FINALE_STICKERS.forEach((src, index) => {
    const angle = (Math.PI * 2 * index) / FINALE_STICKERS.length;
    sticker(src, x + Math.cos(angle) * 160, y + Math.sin(angle) * 110, 72, index % 2 === 0, 1500);
  });
  hitmarker(x, y, 72);
  hitmarker(x - 80, y - 40, 40);
  hitmarker(x + 90, y + 30, 40);
}
