import { describe, expect, it } from "vitest";
import { createBoardGate } from "./boardGate";

describe("board request gate", () => {
  it("drops a stale loadMore after a full reload", () => {
    const gate = createBoardGate();
    const load = gate.bumpCard("noun");
    gate.bumpAll();
    expect(gate.isCard("noun", load)).toBe(false);
  });

  it("drops a stale shuffle after the name changes", () => {
    const gate = createBoardGate();
    const shuffle = gate.bumpCard("noun");
    gate.bumpAll();
    expect(gate.isCard("noun", shuffle)).toBe(false);
  });

  it("keeps only the newest request on the same card", () => {
    const gate = createBoardGate();
    const first = gate.bumpCard("noun");
    const second = gate.bumpCard("noun");
    expect(gate.isCard("noun", first)).toBe(false);
    expect(gate.isCard("noun", second)).toBe(true);
  });
});
