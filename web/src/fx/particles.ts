import { prefersReducedMotion } from "./motion";

type Particle = {
  kind: "spark" | "rect" | "diamond";
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  w: number;
  h: number;
  color: string;
  life: number;
  maxLife: number;
  rot: number;
  vr: number;
  flutter: number;
};

const PALETTE = ["#FF6B2C", "#00D4B8", "#FFD22B", "#FF4D8D", "#F6F3EA", "#84A6FF"];

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let particles: Particle[] = [];
let rafId = 0;
let lastTs = 0;

export function bindCanvas(node: HTMLCanvasElement): void {
  canvas = node;
  ctx = node.getContext("2d");
  resizeCanvas();
}

export function resizeCanvas(): void {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

export function sparkSpeed(mobile: boolean, local = false): number {
  if (local) return 140 + Math.random() * 160;
  return mobile ? 300 + Math.random() * 420 : 420 + Math.random() * 560;
}

export function sparkLife(local = false): number {
  return local ? 0.32 + Math.random() * 0.18 : 0.55 + Math.random() * 0.37;
}

export function spawnSparks(x: number, y: number, color: string, count = 14, local = false): void {
  spawnBurst(x, y, [color, "#F6F3EA"], count, local);
}

export function spawnBurst(x: number, y: number, colors: string[], count = 24, local = false): void {
  if (prefersReducedMotion()) return;
  const mobile = window.innerWidth < 700;
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const speed = sparkSpeed(mobile, local);
    particles.push({
      kind: i % 5 === 0 ? "diamond" : "spark",
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      r: 2.5 + Math.random() * 2.5,
      w: 6,
      h: 9,
      color: colors[i % colors.length] ?? "#F6F3EA",
      life: 0,
      maxLife: sparkLife(local),
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 10,
      flutter: 0,
    });
  }
  startLoop();
}

export function spawnConfetti(tray: DOMRect | null, total?: number): void {
  if (prefersReducedMotion()) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const mobile = w < 700;
  const scale = total ? total / (mobile ? 90 : 140) : 1;
  const sideCount = Math.round((mobile ? 30 : 45) * scale);
  const burstCount = Math.round((mobile ? 30 : 50) * scale);
  for (const side of [-1, 1]) {
    const ox = side < 0 ? 12 : w - 12;
    for (let i = 0; i < sideCount; i += 1) {
      const baseAngle = side < 0 ? -Math.PI * 0.34 : -Math.PI * 0.66;
      const angle = baseAngle + (Math.random() - 0.5) * 0.62;
      const speed = (mobile ? 430 : 560) + Math.random() * 340;
      particles.push(confetto(ox, h - 18, angle, speed, i));
    }
  }
  const cx = tray ? tray.left + tray.width / 2 : w / 2;
  const cy = tray ? tray.top + tray.height / 2 : h / 3;
  for (let i = 0; i < burstCount; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 180 + Math.random() * 440;
    particles.push({
      ...confetto(cx, cy, angle, speed, i),
      kind: i % 2 === 0 ? "spark" : "diamond",
      vy: Math.sin(angle) * speed - 120,
      maxLife: 1 + Math.random() * 0.8,
    });
  }
  startLoop();
}

function confetto(x: number, y: number, angle: number, speed: number, i: number): Particle {
  return {
    kind: i % 5 === 0 ? "diamond" : "rect",
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    r: 4,
    w: 6 + Math.random() * 5,
    h: 9 + Math.random() * 6,
    color: PALETTE[i % PALETTE.length],
    life: 0,
    maxLife: 1.9 + Math.random() * 0.7,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 14,
    flutter: Math.random() * 6,
  };
}

function startLoop(): void {
  if (rafId) return;
  lastTs = performance.now();
  rafId = requestAnimationFrame(tick);
}

function tick(now: number): void {
  if (!ctx) return;
  const dt = Math.min((now - lastTs) / 1000, 0.05);
  lastTs = now;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  const next: Particle[] = [];
  for (const p of particles) {
    p.life += dt;
    if (p.life >= p.maxLife) continue;
    drawParticle(ctx, p, dt);
    next.push(p);
  }
  particles = next;
  ctx.globalAlpha = 1;
  if (particles.length > 0) rafId = requestAnimationFrame(tick);
  else {
    rafId = 0;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle, dt: number): void {
  const t = p.life / p.maxLife;
  if (p.kind === "spark") {
    p.vy += 520 * dt;
    p.vx *= Math.pow(0.97, dt * 60);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * (1 - t * 0.35), 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  p.vy += 460 * dt;
  p.vx *= 0.985;
  p.x += p.vx * dt + Math.sin(p.life * 8 + p.flutter) * 24 * dt;
  p.y += p.vy * dt;
  p.rot += p.vr * dt;
  ctx.save();
  ctx.globalAlpha = t > 0.72 ? (1 - t) / 0.28 : 1;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.fillStyle = p.color;
  if (p.kind === "diamond") ctx.fillRect(-p.w / 2, -p.w / 2, p.w, p.w);
  else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.cos(p.rot * 0.7));
  ctx.restore();
}
