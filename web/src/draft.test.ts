import { describe, expect, it } from "vitest";
import { caretAfterEdit, editDraft, spliceDraft } from "./draft";

const name = "Ruslan Ershov";

describe("draft edits", () => {
  it("rejects select all replace with an invalid letter", () => {
    const result = editDraft(name, [], "z", "en");
    expect(result.draft).toBe("");
    expect(result.blocked).toBe(true);
    expect(result.blockedChar).toBe("z");
  });

  it("accepts select all replace with valid letters", () => {
    const result = editDraft(name, [], "run", "en");
    expect(result.draft).toBe("run");
    expect(result.blocked).toBe(false);
  });

  it("inserts a valid letter at a mid string caret", () => {
    const candidate = spliceDraft("sun", 0, 0, "a");
    const result = editDraft(name, [], candidate, "en");
    expect(candidate).toBe("asun");
    expect(result.draft).toBe("asun");
    expect(caretAfterEdit(candidate, result.draft, 1)).toBe(1);
  });

  it("pastes into a selected range and filters the result", () => {
    const candidate = spliceDraft("sun", 1, 2, "a");
    const result = editDraft(name, [], candidate, "en");
    expect(candidate).toBe("san");
    expect(result.draft).toBe("san");
  });
});
