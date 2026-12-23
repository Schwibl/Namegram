import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_NODES, clearMemes, liveMemeCount } from "./memeEngine";
import { playFilterMeme, playPickMeme, playTypedPick, resetFilterMemeClock } from "./memeFx";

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

describe("meme fx engine", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div class="fx-layer"></div><div class="app-shell"></div><div id="tray"></div><input class="card-filter__input" />';
    mockMotion(false);
    resetFilterMemeClock();
    clearMemes();
  });

  afterEach(() => {
    clearMemes();
    vi.useRealTimers();
  });

  it("raises the sticker cap to 120", () => {
    expect(MAX_NODES).toBe(120);
  });

  it("skips stickers when reduced motion is on", () => {
    mockMotion(true);
    playPickMeme(40, 40, "#fff");
    playTypedPick("#fff");
    expect(liveMemeCount()).toBe(0);
  });

  it("spawns pick stickers and a callout", () => {
    playPickMeme(80, 90, "#FF6B2C");
    expect(document.querySelectorAll(".meme-sticker").length).toBeGreaterThan(3);
    expect(document.querySelector(".mlg-callout")).not.toBeNull();
  });

  it("plays pick fx from the tray for typed commits", () => {
    playTypedPick("#F6F3EA");
    expect(document.querySelectorAll(".meme-sticker").length).toBeGreaterThan(0);
  });

  it("fans pick stickers far from the burst center", () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 1440 });
    playPickMeme(400, 300, "#FF6B2C");
    const stickers = [...document.querySelectorAll(".meme-sticker")] as HTMLElement[];
    const flights = stickers.map((node) => {
      const dx = parseFloat(node.style.getPropertyValue("--dx"));
      const dy = parseFloat(node.style.getPropertyValue("--dy"));
      return Math.hypot(dx, dy);
    });
    expect(Math.max(...flights)).toBeGreaterThan(300);
    expect(flights.filter((dist) => dist > 280).length).toBeGreaterThan(3);
    const life = parseFloat(stickers[0]?.style.animationDuration ?? "0");
    expect(life).toBeGreaterThanOrEqual(850);
    expect(life).toBeLessThanOrEqual(1050);
  });

  it("sprays consecutive filter gifs on alternating angles", () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 1440 });
    let now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    const input = document.querySelector(".card-filter__input") as HTMLElement;
    playFilterMeme(input);
    now = 1040;
    playFilterMeme(input);
    const stickers = [...document.querySelectorAll(".meme-sticker")] as HTMLElement[];
    expect(stickers.length).toBe(2);
    const angles = stickers.map((node) => {
      const dx = parseFloat(node.style.getPropertyValue("--dx"));
      const dy = parseFloat(node.style.getPropertyValue("--dy"));
      return Math.atan2(dy, dx);
    });
    expect(Math.abs(angles[0]! - angles[1]!)).toBeGreaterThan(0.3);
    const dist = Math.hypot(
      parseFloat(stickers[0]!.style.getPropertyValue("--dx")),
      parseFloat(stickers[0]!.style.getPropertyValue("--dy")),
    );
    expect(dist).toBeGreaterThan(180);
  });

  it("lets rapid filter typing through a 28ms gate", () => {
    let now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    const input = document.querySelector(".card-filter__input") as HTMLElement;
    playFilterMeme(input);
    const first = document.querySelectorAll(".meme-sticker").length;
    expect(first).toBeGreaterThan(0);
    now = 1020;
    playFilterMeme(input);
    expect(document.querySelectorAll(".meme-sticker").length).toBe(first);
    now = 1030;
    playFilterMeme(input);
    expect(document.querySelectorAll(".meme-sticker").length).toBeGreaterThan(first);
  });
});
