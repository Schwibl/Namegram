import { describe, expect, it } from "vitest";
import { formatLatency, heatLevel } from "./motion";

describe("motion helpers", () => {
  it("formats real elapsed microseconds as milliseconds", () => {
    expect(formatLatency(400)).toBe("0.4 ms");
    expect(formatLatency(null)).toBe("0.0 ms");
  });

  it("maps completion ratio to heat states", () => {
    expect(heatLevel(0, 12, 12)).toBe("low");
    expect(heatLevel(8, 12, 4)).toBe("mid");
    expect(heatLevel(10, 12, 2)).toBe("hot");
    expect(heatLevel(12, 12, 0)).toBe("win");
  });
});
