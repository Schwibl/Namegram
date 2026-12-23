import { PIXEL_STICKERS } from "./vfxAssets";

export const MAX_NODES = 120;

let active = 0;
const live: HTMLElement[] = [];

export function layer(): HTMLElement | null {
  return document.querySelector(".fx-layer");
}

export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)] as T;
}

export function isMobile(): boolean {
  return window.innerWidth < 700;
}

export function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function drop(node: HTMLElement): void {
  const index = live.indexOf(node);
  if (index < 0) {
    if (node.isConnected) node.remove();
    return;
  }
  live.splice(index, 1);
  if (node.isConnected) node.remove();
  active = Math.max(0, active - 1);
}

function evict(): void {
  const node = live[0];
  if (!node) return;
  drop(node);
}

export function mount(node: HTMLElement, life: number): void {
  const host = layer();
  if (!host) return;
  while (active >= MAX_NODES) evict();
  active += 1;
  live.push(node);
  host.appendChild(node);
  const done = () => {
    if (!live.includes(node) && !node.isConnected) return;
    drop(node);
  };
  node.addEventListener("animationend", done, { once: true });
  window.setTimeout(done, life + 48);
}

export function sticker(
  src: string,
  x: number,
  y: number,
  size: number,
  spin: boolean,
  life: number,
  dx = rand(-220, 220),
  dy = rand(-180, 80),
): void {
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  img.className = spin ? "meme-sticker is-spin" : "meme-sticker";
  if (PIXEL_STICKERS.has(src) || size <= 64) img.classList.add("is-pixel");
  img.style.left = `${x}px`;
  img.style.top = `${y}px`;
  img.style.width = `${size}px`;
  img.style.height = `${size}px`;
  img.style.animationDuration = `${life}ms`;
  img.style.setProperty("--dx", `${dx}px`);
  img.style.setProperty("--dy", `${dy}px`);
  img.style.setProperty("--spin", `${spin ? rand(280, 540) : rand(-18, 18)}deg`);
  mount(img, life);
}

export function hitmarker(x: number, y: number, size: number): void {
  const mark = document.createElement("div");
  mark.className = "hitmarker";
  mark.style.left = `${x}px`;
  mark.style.top = `${y}px`;
  mark.style.width = `${size}px`;
  mark.style.height = `${size}px`;
  mark.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2v6M12 16v6M2 12h6M16 12h6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  mount(mark, 420);
}

export function burstStickers(
  pool: readonly string[],
  x: number,
  y: number,
  count: number,
  sizeMin: number,
  sizeMax: number,
  life: number,
  radius: number,
): void {
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + rand(-0.22, 0.22);
    const dist = radius * rand(0.75, 1.15);
    sticker(
      pick(pool),
      x + Math.cos(angle) * dist * 0.12,
      y + Math.sin(angle) * dist * 0.1,
      rand(sizeMin, sizeMax),
      true,
      life,
      Math.cos(angle) * dist,
      Math.sin(angle) * dist,
    );
  }
}

export function dismissCallouts(): void {
  live.filter((node) => node.classList.contains("mlg-callout")).forEach((node) => drop(node));
}

export function clearMemes(): void {
  live.splice(0).forEach((node) => {
    if (node.isConnected) node.remove();
  });
  active = 0;
  document.querySelectorAll(".meme-sticker, .hitmarker, .mlg-callout").forEach((node) => node.remove());
}

export function liveMemeCount(): number {
  return document.querySelectorAll(".meme-sticker, .hitmarker, .mlg-callout").length;
}
