import { prefersReducedMotion } from "./motion";
import { spawnConfetti, spawnSparks } from "./particles";
import { finaleCallout, spawnFinaleCallout } from "./memeCallouts";
import { burstStickers, hitmarker, isMobile, pick, rand, sticker } from "./memeEngine";
import { flashOverlay, pulseStrobe, shakeScreen } from "./memeShake";
import { FINALE_STICKERS, LAUGH } from "./vfxAssets";

let generation = 0;
let timers: number[] = [];

function later(fn: () => void, ms: number, gen: number): void {
  const id = window.setTimeout(() => {
    if (generation === gen) fn();
  }, ms);
  timers.push(id);
}

export function pendingFinaleTimers(): number {
  return timers.length;
}

export function cancelFinaleWaves(): void {
  generation += 1;
  timers.forEach((id) => window.clearTimeout(id));
  timers = [];
}

function edgePoint(): { x: number; y: number } {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const edge = Math.floor(Math.random() * 4);
  if (edge === 0) return { x: rand(16, w - 16), y: rand(8, 70) };
  if (edge === 1) return { x: rand(16, w - 16), y: rand(h - 70, h - 8) };
  if (edge === 2) return { x: rand(8, 70), y: rand(16, h - 16) };
  return { x: rand(w - 70, w - 8), y: rand(16, h - 16) };
}

function spray(count: number, life: number): void {
  const mobile = isMobile();
  for (let i = 0; i < count; i += 1) {
    const from = edgePoint();
    sticker(
      pick(FINALE_STICKERS),
      from.x,
      from.y,
      mobile ? rand(96, 150) : rand(120, 210),
      true,
      life,
      (window.innerWidth / 2 - from.x) * rand(0.15, 0.55),
      (window.innerHeight / 2 - from.y) * rand(0.15, 0.55),
    );
  }
}

function wave1(tray: DOMRect | null): void {
  const mobile = isMobile();
  const w = window.innerWidth;
  const h = window.innerHeight;
  sticker(LAUGH, w / 2, mobile ? 78 : 96, mobile ? 210 : 300, false, 1800, 0, 24);
  shakeScreen(true);
  flashOverlay(900);
  pulseStrobe(1200);
  const marks = [
    [w * 0.12, h * 0.18],
    [w * 0.88, h * 0.18],
    [w * 0.14, h * 0.82],
    [w * 0.86, h * 0.82],
    [w * 0.5, h * 0.12],
  ];
  marks.forEach(([mx, my], index) => hitmarker(mx, my, index === 4 ? 96 : 78));
  spawnFinaleCallout(finaleCallout(1), w / 2, mobile ? h * 0.2 : h * 0.16, 900);
  spawnConfetti(tray, 180);
}

function wave2(): void {
  spray(14, 1500);
}

function wave3(tray: DOMRect | null): void {
  const mobile = isMobile();
  spray(14, 1500);
  sticker(LAUGH, rand(window.innerWidth * 0.25, window.innerWidth * 0.75), window.innerHeight * 0.2, mobile ? 160 : 220, false, 1500);
  spawnConfetti(tray, 120);
  spawnFinaleCallout(finaleCallout(3), window.innerWidth / 2, window.innerHeight * 0.18, 700);
}

function wave4(): void {
  spray(12, 1500);
  burstStickers(
    ["/vfx/airhorn.png", "/vfx/mind-blown.gif", "/vfx/blob-mindblown.png"],
    window.innerWidth / 2,
    window.innerHeight * 0.24,
    6,
    isMobile() ? 90 : 120,
    isMobile() ? 130 : 170,
    1400,
    240,
  );
  spawnSparks(window.innerWidth / 2, window.innerHeight * 0.3, "#FF4D8D", 48);
  spawnFinaleCallout(finaleCallout(4), window.innerWidth / 2, window.innerHeight * 0.32, 900);
}

export function startFinaleWaves(tray: DOMRect | null): void {
  cancelFinaleWaves();
  if (prefersReducedMotion()) return;
  const gen = generation;
  wave1(tray);
  later(() => wave2(), 400, gen);
  later(() => wave3(tray), 1000, gen);
  later(() => wave4(), 1800, gen);
}
