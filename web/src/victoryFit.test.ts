import { describe, expect, it } from "vitest";
import { glyphsOf, splitWords } from "./anagramMap";
import { shrinkUntil, stepFont, widthShrinkTargets } from "./victoryFit";

describe("victory word wrap and fit", () => {
  it("groups words without splitting hyphenated tokens", () => {
    const glyphs = glyphsOf("Anastasia Dribblespoon-Tuesday", "en");
    const groups = splitWords(glyphs);
    expect(groups).toHaveLength(2);
    expect(glyphs.slice(groups[0]!.start, groups[0]!.end).map((glyph) => glyph.ch).join("")).toBe("Anastasia");
    expect(glyphs.slice(groups[1]!.start, groups[1]!.end).map((glyph) => glyph.ch).join("")).toBe("Dribblespoon-Tuesday");
    expect(glyphs[groups[0]!.end]?.ch).toBe(" ");
    expect(groups[1]!.start).toBe(groups[0]!.end + 1);
  });

  it("keeps destination letter indices stable across spaces", () => {
    const glyphs = glyphsOf("LUNAR AS", "en");
    const groups = splitWords(glyphs);
    expect(groups.map((group) => [group.start, group.end])).toEqual([
      [0, 5],
      [6, 8],
    ]);
    expect(glyphs[5]?.ch).toBe(" ");
  });

  it("shrinks only until the measured size fits", () => {
    expect(shrinkUntil(52, 13, (size) => size <= 40)).toBe(40);
    expect(shrinkUntil(26, 13, () => true)).toBe(26);
    expect(shrinkUntil(20, 13, () => false)).toBe(13);
  });

  it("shrinks only the element whose widest word overflows", () => {
    expect(widthShrinkTargets(400, 145, 278)).toEqual({ name: true, sentence: false });
    expect(widthShrinkTargets(120, 300, 278)).toEqual({ name: false, sentence: true });
    expect(widthShrinkTargets(120, 145, 278)).toEqual({ name: false, sentence: false });
  });

  it("never steps a fractional size below the 13px floor", () => {
    let size = 33.8;
    while (size > 13) size = stepFont(size);
    expect(size).toBe(13);
    expect(stepFont(13.8)).toBe(13);
    expect(stepFont(12.8)).toBe(13);
    expect(shrinkUntil(33.8, 13, () => false)).toBe(13);
  });
});
