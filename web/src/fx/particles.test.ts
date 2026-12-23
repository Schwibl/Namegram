import { describe, expect, it } from "vitest";
import { sparkLife, sparkSpeed } from "./particles";

describe("spark burst profile", () => {
  it("launches desktop sparks farther and longer than local landing sparks", () => {
    const far = Array.from({ length: 24 }, () => sparkSpeed(false));
    const local = Array.from({ length: 24 }, () => sparkSpeed(false, true));
    expect(Math.min(...far)).toBeGreaterThanOrEqual(420);
    expect(Math.max(...far)).toBeLessThanOrEqual(980);
    expect(Math.max(...local)).toBeLessThan(Math.min(...far));
    const lives = Array.from({ length: 24 }, () => sparkLife());
    expect(Math.min(...lives)).toBeGreaterThanOrEqual(0.55);
    expect(Math.max(...lives)).toBeLessThanOrEqual(0.92);
  });

  it("keeps mobile spark speed in the tighter fan range", () => {
    const speeds = Array.from({ length: 24 }, () => sparkSpeed(true));
    expect(Math.min(...speeds)).toBeGreaterThanOrEqual(300);
    expect(Math.max(...speeds)).toBeLessThanOrEqual(720);
  });
});
