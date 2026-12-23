import { describe, expect, it } from "vitest";
import { mapAnagramLetters, sentenceFromWords } from "./anagramMap";

describe("anagram letter mapping", () => {
  it("maps English duplicates and spaces one to one", () => {
    const mapped = mapAnagramLetters("Ann Bo", "ban no", "en");
    expect(mapped.pairs).toHaveLength(5);
    const sources = mapped.pairs.map((pair) => pair.sourceIndex);
    const dests = mapped.pairs.map((pair) => pair.destIndex);
    expect(new Set(sources).size).toBe(5);
    expect(new Set(dests).size).toBe(5);
    expect(mapped.source.filter((glyph) => glyph.letter)).toHaveLength(5);
    expect(mapped.dest.filter((glyph) => glyph.letter)).toHaveLength(5);
    expect(mapped.source[3]?.letter).toBe(false);
    expect(mapped.dest[3]?.ch).toBe(" ");
  });

  it("folds Russian yo to ye when pairing letters", () => {
    const mapped = mapAnagramLetters("Алёна", "алена", "ru");
    expect(mapped.pairs).toHaveLength(5);
    expect(mapped.pairs.every((pair) => pair.folded !== "ё")).toBe(true);
    expect(mapped.source[2]?.folded).toBe("е");
    expect(mapped.dest[2]?.folded).toBe("е");
  });

  it("leaves punctuation in the ending sentence unmapped", () => {
    const mapped = mapAnagramLetters("Ada!", "a-da!", "en");
    expect(mapped.pairs).toHaveLength(3);
    expect(mapped.dest.filter((glyph) => !glyph.letter).map((glyph) => glyph.ch)).toEqual(["-", "!"]);
    expect(mapped.pairs.map((pair) => mapped.dest[pair.destIndex]?.ch.toLowerCase()).sort()).toEqual(["a", "a", "d"]);
  });

  it("maps multi word anagrams without reusing a source letter", () => {
    const sentence = sentenceFromWords(["lunar", "as"]);
    const mapped = mapAnagramLetters("Ruslan", sentence, "en");
    expect(sentence).toBe("lunar as");
    expect(mapped.pairs).toHaveLength(6);
    expect(new Set(mapped.pairs.map((pair) => pair.sourceIndex)).size).toBe(6);
    expect(mapped.dest[5]?.ch).toBe(" ");
  });

  it("leaves unmatched destination letters without a source pair", () => {
    const mapped = mapAnagramLetters("Ada", "adam", "en");
    expect(mapped.pairs).toHaveLength(3);
    const paired = new Set(mapped.pairs.map((pair) => pair.destIndex));
    const unmatched = mapped.dest.flatMap((glyph, index) => (glyph.letter && !paired.has(index) ? [glyph.ch] : []));
    expect(unmatched).toEqual(["m"]);
  });
});
