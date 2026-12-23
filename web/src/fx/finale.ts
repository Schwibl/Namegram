import { prefersReducedMotion } from "./motion";
import { cancelFinaleWaves, startFinaleWaves } from "./finaleWaves";
import { clearMemes } from "./memeEngine";
import { clearShake } from "./memeShake";

export { cancelFinaleWaves, pendingFinaleTimers } from "./finaleWaves";

export function cancelFinale(): void {
  cancelFinaleWaves();
  clearMemes();
  clearShake();
}

export function playFinale(tray: HTMLElement | null): void {
  cancelFinaleWaves();
  if (prefersReducedMotion()) return;
  const rect = tray?.getBoundingClientRect() ?? null;
  const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
  placeShock("shockwave-a", cx, cy);
  placeShock("shockwave-b", cx, cy);
  placeShock("shockwave-c", cx, cy);
  const sweep = document.getElementById("prism-sweep");
  if (sweep) {
    sweep.classList.remove("is-playing");
    void sweep.offsetWidth;
    sweep.classList.add("is-playing");
  }
  startFinaleWaves(rect);
}

function placeShock(id: string, x: number, y: number): void {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("div");
    el.id = id;
    el.className = id === "shockwave-b" ? "shockwave shockwave--b" : "shockwave";
    el.setAttribute("aria-hidden", "true");
    document.body.appendChild(el);
  }
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.classList.remove("is-playing");
  void el.offsetWidth;
  el.classList.add("is-playing");
}
