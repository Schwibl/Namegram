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
