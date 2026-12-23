export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function formatLatency(elapsedUs: number | null): string {
  if (elapsedUs === null) return "0.0 ms";
  return `${(elapsedUs / 1000).toFixed(1)} ms`;
}

export function heatLevel(used: number, total: number, remaining: number): "low" | "mid" | "hot" | "win" {
  if (total > 0 && remaining === 0) return "win";
  if (remaining > 0 && remaining <= 3) return "hot";
  const ratio = total === 0 ? 0 : used / total;
  if (ratio >= 0.6) return "mid";
  return "low";
}
