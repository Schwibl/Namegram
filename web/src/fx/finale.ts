import { prefersReducedMotion } from "./motion";
import { playFinaleMemes } from "./memeFx";
import { spawnConfetti } from "./particles";

export function playFinale(tray: HTMLElement | null): void {
  if (prefersReducedMotion()) return;
  const rect = tray?.getBoundingClientRect() ?? null;
  const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
  placeShock("shockwave-a", cx, cy);
  placeShock("shockwave-b", cx, cy);
  const sweep = document.getElementById("prism-sweep");
  if (sweep) {
    sweep.classList.remove("is-playing");
    void sweep.offsetWidth;
    sweep.classList.add("is-playing");
  }
  window.setTimeout(() => spawnConfetti(rect), 80);
  playFinaleMemes();
}

function placeShock(id: string, x: number, y: number): void {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.classList.remove("is-playing");
  void el.offsetWidth;
  el.classList.add("is-playing");
}
