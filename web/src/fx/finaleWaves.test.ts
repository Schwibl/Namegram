import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cancelFinale, pendingFinaleTimers, playFinale } from "./finale";
import { cancelFinaleWaves, startFinaleWaves } from "./finaleWaves";
import { clearMemes } from "./memeEngine";

function mockMotion(reduce: boolean): void {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent() { return false; },
  })) as typeof window.matchMedia;
}

describe("finale waves", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div class="fx-layer"><div id="prism-sweep" class="prism-sweep"></div></div><div class="app-shell"></div><div id="shockwave-a" class="shockwave"></div><div id="shockwave-b" class="shockwave"></div>';
    mockMotion(false);
    cancelFinale();
  });

  afterEach(() => {
    cancelFinale();
    vi.useRealTimers();
  });

  it("schedules later waves and cancels them cleanly", () => {
    vi.useFakeTimers();
    startFinaleWaves(null);
    expect(pendingFinaleTimers()).toBe(3);
    cancelFinaleWaves();
    expect(pendingFinaleTimers()).toBe(0);
    vi.runAllTimers();
    expect(pendingFinaleTimers()).toBe(0);
  });

  it("does not schedule waves under reduced motion", () => {
    mockMotion(true);
    playFinale(null);
    expect(pendingFinaleTimers()).toBe(0);
    expect(document.querySelectorAll(".meme-sticker").length).toBe(0);
  });

  it("clears lingering stickers when the finale is cancelled", () => {
    playFinale(null);
    expect(document.querySelectorAll(".meme-sticker").length).toBeGreaterThan(0);
    cancelFinale();
    clearMemes();
    expect(document.querySelectorAll(".meme-sticker, .mlg-callout").length).toBe(0);
  });
});
