import { describe, expect, it } from "vitest";
import { copyFor } from "./copy";
import { clearedPlay, finaleOpen } from "./playReset";

describe("play again reset", () => {
  it("clears sentence state and closes the finale", () => {
    const next = clearedPlay();
    expect(next.placed).toEqual([]);
    expect(next.draft).toBe("");
    expect(next.queries).toEqual({ noun: "", verb: "", adj: "", prep: "" });
    expect(next.target).toBeUndefined();
    expect(next.error).toBe("");
    expect(next.editing).toBe(false);
    expect(finaleOpen(true, next.editing)).toBe(true);
    expect(finaleOpen(false, next.editing)).toBe(false);
  });

  it("keeps the win modal closed while editing a complete sentence", () => {
    expect(finaleOpen(true, true)).toBe(false);
  });

  it("labels Play again separately from Replay FX", () => {
    expect(copyFor("en").playAgain).toBe("Play again");
    expect(copyFor("en").replay).toBe("Replay FX");
    expect(copyFor("en").edit).toBe("Keep editing");
    expect(copyFor("ru").playAgain).toBe("Начать заново");
    expect(copyFor("ru").replay).toBe("Ещё эффекты");
    expect(copyFor("ru").edit).toBe("Редактировать");
    expect(copyFor("ru").playAgain.includes("-")).toBe(false);
    expect(copyFor("ru").replay.includes("-")).toBe(false);
  });
});
