import { prefersReducedMotion } from "./motion";
import { spawnSparks } from "./particles";
import type { LetterPair } from "../anagramMap";

let generation = 0;
let animations: Animation[] = [];
let copies: HTMLElement[] = [];
let timers: number[] = [];

export function cancelAnagramSlide(): void {
  generation += 1;
  animations.forEach((animation) => animation.cancel());
  animations = [];
  timers.forEach((id) => window.clearTimeout(id));
  timers = [];
  copies.forEach((node) => node.remove());
  copies = [];
  document.querySelectorAll(".victory-anagram__fly").forEach((node) => node.remove());
}

function later(fn: () => void, ms: number, gen: number): void {
  const id = window.setTimeout(() => {
    if (generation === gen) fn();
  }, ms);
  timers.push(id);
}

function settle(): Promise<void> {
  const fonts = document.fonts?.ready ?? Promise.resolve();
  return fonts.then(
    () =>
      new Promise((resolve) => {
        window.requestAnimationFrame(() => resolve());
      }),
  );
}

function center(rect: DOMRect): { x: number; y: number } {
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

export async function playAnagramSlide(
  root: HTMLElement,
  pairs: LetterPair[],
  onLand: (destIndex: number) => void,
): Promise<void> {
  cancelAnagramSlide();
  if (prefersReducedMotion() || pairs.length === 0) {
    pairs.forEach((pair) => onLand(pair.destIndex));
    return;
  }
  const gen = generation;
  await settle();
  if (generation !== gen) return;
  const host = root.querySelector(".victory-slide") ?? root;
  const stagger = Math.min(45, Math.floor(1100 / Math.max(pairs.length - 1, 1)));
  const duration = Math.min(700, 1800 - stagger * Math.max(pairs.length - 1, 0));
  pairs.forEach((pair, order) => {
    later(() => {
      const from = root.querySelector(`[data-source-letter="${pair.sourceIndex}"]`);
      const to = root.querySelector(`[data-dest-letter="${pair.destIndex}"]`);
      if (!(from instanceof HTMLElement) || !(to instanceof HTMLElement)) {
        onLand(pair.destIndex);
        return;
      }
      const start = from.getBoundingClientRect();
      const end = to.getBoundingClientRect();
      const copy = document.createElement("span");
      copy.className = "victory-anagram__fly";
      copy.textContent = to.textContent || from.textContent;
      copy.style.left = `${start.left}px`;
      copy.style.top = `${start.top}px`;
      copy.style.width = `${start.width}px`;
      copy.style.height = `${start.height}px`;
      copy.style.fontSize = getComputedStyle(from).fontSize;
      host.appendChild(copy);
      copies.push(copy);
      const dx = center(end).x - center(start).x;
      const dy = center(end).y - center(start).y;
      const tilt = order % 2 === 0 ? 12 : -12;
      const startSize = parseFloat(getComputedStyle(from).fontSize);
      const endSize = parseFloat(getComputedStyle(to).fontSize);
      const scale = endSize / Math.max(startSize, 1);
      const animation = copy.animate(
        [
          { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1 },
          { transform: `translate(${dx * 0.55}px, ${dy * 0.55}px) scale(1.15) rotate(${tilt}deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(0deg)`, opacity: 1 },
        ],
        { duration, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
      );
      animations.push(animation);
      animation.finished
        .then(() => {
          if (generation !== gen) return;
          onLand(pair.destIndex);
          spawnSparks(center(end).x, center(end).y, "#FFD22B", 8, true);
          copy.remove();
        })
        .catch(() => undefined);
    }, order * stagger, gen);
  });
}
