import { prefersReducedMotion } from "./motion";
import { spawnSparks } from "./particles";
import { spawnCallout, spawnRandomCallout, mixCallout, shuffleAllCallout } from "./memeCallouts";
import { burstStickers, hitmarker, isMobile, pick, rand, sticker } from "./memeEngine";
import { flashOverlay, pulseStrobe, shakeScreen } from "./memeShake";
import { trayPickPoint } from "../playReset";
import { FILTER_STICKERS, LAUGH, PICK_STICKERS, SHUFFLE_ALL_STICKERS, SPIN_STICKERS } from "./vfxAssets";

let filterIndex = 0;
let lastFilterAt = Number.NEGATIVE_INFINITY;

export { clearMemes, liveMemeCount, MAX_NODES } from "./memeEngine";

export function playTypedPick(color: string): void {
  const point = trayPickPoint(document.getElementById("tray"));
  playPickMeme(point.x, point.y, color);
}

export function playPickMeme(x: number, y: number, color: string): void {
  if (prefersReducedMotion()) return;
  const mobile = isMobile();
  const laugh = mobile ? rand(120, 145) : rand(150, 190);
  sticker(
    LAUGH,
    x,
    y,
    laugh,
    false,
    1050,
    mobile ? rand(-80, 80) : rand(-150, 150),
    mobile ? rand(-115, -55) : rand(-180, -80),
  );
  const extras = 4 + Math.floor(Math.random() * 3);
  burstStickers(
    PICK_STICKERS,
    x,
    y,
    extras,
    mobile ? 72 : 96,
    mobile ? 96 : 130,
    rand(850, 1050),
    mobile ? rand(240, 340) : rand(420, 560),
  );
  const marks = 2 + Math.floor(Math.random() * 2);
  for (let i = 0; i < marks; i += 1) {
    hitmarker(x + (mobile ? rand(-75, 75) : rand(-130, 130)), y + (mobile ? rand(-65, 65) : rand(-100, 100)), rand(60, 88));
  }
  spawnSparks(x, y, color, 36 + Math.floor(Math.random() * 9));
  shakeScreen(false);
  spawnRandomCallout(x, y - (mobile ? 70 : 96), 1300);
}

export function playFilterMeme(input: HTMLElement): void {
  if (prefersReducedMotion()) return;
  const now = performance.now();
  if (now - lastFilterAt < 28) return;
  lastFilterAt = now;
  const rect = input.getBoundingClientRect();
  const x = rect.left + rect.width * 0.72;
  const y = rect.top + rect.height * 0.35;
  const src = FILTER_STICKERS[filterIndex % FILTER_STICKERS.length] as string;
  const mobile = isMobile();
  const dist = mobile ? rand(120, 190) : rand(200, 320);
  const angle = -Math.PI * 0.72 + (filterIndex % 7) * (Math.PI / 6) + rand(-0.12, 0.12);
  filterIndex += 1;
  sticker(src, x, y, rand(76, 104), filterIndex % 2 === 0, rand(700, 800), Math.cos(angle) * dist, Math.sin(angle) * dist);
  hitmarker(x + 10, y + 8, 36);
  spawnSparks(x, y, "#F6F3EA", 8);
}

export function playShuffleMemes(x: number, y: number, big: boolean): void {
  if (prefersReducedMotion()) return;
  if (!big) {
    burstStickers(SPIN_STICKERS, x, y, 8, isMobile() ? 72 : 88, isMobile() ? 96 : 120, rand(900, 1000), isMobile() ? rand(220, 300) : rand(380, 500));
    hitmarker(x, y, 64);
    hitmarker(x + 36, y - 22, 52);
    spawnCallout(mixCallout(), x, y - 70, 1200);
    shakeScreen(false);
    return;
  }
  const mobile = isMobile();
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (let i = 0; i < 28; i += 1) {
    const edge = i % 4;
    const sx = edge === 0 ? rand(20, w * 0.3) : edge === 1 ? rand(w * 0.7, w - 20) : rand(24, w - 24);
    const sy = edge === 2 ? rand(20, h * 0.28) : edge === 3 ? rand(h * 0.7, h - 20) : rand(24, h - 24);
    sticker(
      pick(SHUFFLE_ALL_STICKERS),
      sx,
      sy,
      mobile ? rand(76, 110) : rand(110, 160),
      true,
      1400,
      (w / 2 - sx) * rand(0.2, 0.8),
      (h / 2 - sy) * rand(0.2, 0.8),
    );
  }
  const laughs = 2 + Math.floor(Math.random() * 2);
  for (let i = 0; i < laughs; i += 1) {
    sticker(LAUGH, rand(w * 0.2, w * 0.8), rand(h * 0.2, h * 0.7), mobile ? rand(140, 170) : rand(160, 210), false, 1500);
  }
  for (let i = 0; i < 4; i += 1) hitmarker(rand(80, w - 80), rand(80, h - 80), rand(72, 110));
  spawnSparks(x, y, "#FFD22B", 120);
  shakeScreen(true);
  pulseStrobe(1100);
  flashOverlay(800);
  spawnCallout(shuffleAllCallout(), w / 2, h * 0.28, 1600, true);
}

export function resetFilterMemeClock(): void {
  lastFilterAt = Number.NEGATIVE_INFINITY;
  filterIndex = 0;
}
