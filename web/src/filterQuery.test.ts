import { describe, expect, it } from "vitest";
import { insertedCount, pasteFilter, sanitizeFilter } from "./filterQuery";

describe("filter query sanitizer", () => {
  it("keeps english letters and strips punctuation", () => {
    expect(sanitizeFilter("over!", "en")).toBe("over");
    expect(sanitizeFilter("a,b.c?d", "en")).toBe("abcd");
    expect(sanitizeFilter("sun-run", "en")).toBe("sunrun");
  });

  it("strips digits, symbols, and spaces", () => {
    expect(sanitizeFilter("ab 12 @#", "en")).toBe("ab");
  });

  it("keeps russian letters and folds nothing else in", () => {
    expect(sanitizeFilter("вер!", "ru")).toBe("вер");
    expect(sanitizeFilter("ёж.", "ru")).toBe("ёж");
    expect(sanitizeFilter("вер over", "ru")).toBe("вер");
  });

  it("drops pasted punctuation immediately", () => {
    expect(sanitizeFilter("hello, world!!!", "en")).toBe("helloworld");
  });

  it("counts only newly inserted symbols", () => {
    expect(insertedCount("ov", "ove")).toBe(1);
    expect(insertedCount("ove", "ov")).toBe(0);
  });

  it("keeps the caret after a mid string paste", () => {
    const result = pasteFilter("over", 2, 2, "!!zz", "en");
    expect(result.next).toBe("ovzzer");
    expect(result.caret).toBe(4);
  });
});
