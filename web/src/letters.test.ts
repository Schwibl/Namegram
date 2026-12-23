import { describe, expect, it } from "vitest";
import { applyUsed, appendWord, filterIncoming, tilesFromName } from "./letters";

describe("letter budget", () => {
  it("counts duplicate letters in Ruslan Ershov", () => {
    const tiles = tilesFromName("Ruslan Ershov", "en");
    expect(tiles.find((tile) => tile.letter === "r")?.total).toBe(2);
    expect(tiles.find((tile) => tile.letter === "s")?.total).toBe(2);
  });

  it("folds russian yo and ignores punctuation", () => {
    const state = applyUsed("Ёрш!", "ерш", "ru");
    expect(state.valid).toBe(true);
    expect(state.remainingLetters).toBe(0);
  });

  it("treats ascii hyphen as a separator", () => {
    const state = applyUsed("Ada-Lovelace", "adalovelace", "en");
    expect(state.valid).toBe(true);
    expect(state.remainingLetters).toBe(0);
  });

  it("rejects letters beyond remaining counts", () => {
    const filtered = filterIncoming("Ada", "ad", "aa", "en");
    expect(filtered.accepted).toBe("a");
    expect(filtered.blocked).toBe(true);
    expect(filtered.blockedChar).toBe("a");
  });

  it("appends chips with spaces", () => {
    expect(appendWord("", "sun")).toBe("sun ");
    expect(appendWord("sun ", "run")).toBe("sun run ");
  });

  it("treats unicode dashes as free separators", () => {
    for (const dash of ["\u2010", "\u2011", "\u2012", "\u2013", "\u2014", "\u2015"]) {
      const filtered = filterIncoming("Ada", "", `Ada${dash}`, "en");
      expect(filtered.accepted).toBe(`Ada${dash}`);
      expect(filtered.blocked).toBe(false);
      const state = applyUsed("Ada", `Ada${dash}`, "en");
      expect(state.valid).toBe(true);
      expect(state.remainingLetters).toBe(0);
    }
  });

  it("keeps punctuation without spending letters", () => {
    const filtered = filterIncoming("Ada", "", "Ada!", "en");
    expect(filtered.accepted).toBe("Ada!");
    expect(filtered.blocked).toBe(false);
    const state = applyUsed("Ada", "Ada!", "en");
    expect(state.valid).toBe(true);
    expect(state.remainingLetters).toBe(0);
  });
});
