import { describe, expect, it } from "vitest";
import { calloutPool, finaleCallout, mixCallout, shuffleAllCallout } from "./memeCallouts";

describe("mlg callouts", () => {
  it("keeps Russian stamps free of dashes", () => {
    for (const text of calloutPool("ru")) {
      expect(text.includes("-")).toBe(false);
      expect(text.includes("\u2014")).toBe(false);
      expect(text.includes("\u2013")).toBe(false);
    }
    expect(mixCallout("ru")).toBe("МИКС!");
    expect(shuffleAllCallout("ru")).toBe("ШАФЛ БЕЗУМИЕ");
    expect(finaleCallout(1, "ru")).toBe("ВОТ ЭТО ДА");
    expect(finaleCallout(4, "ru")).toBe("ПОБЕДА");
  });

  it("exposes the English MLG stamps", () => {
    expect(calloutPool("en")).toContain("OH BABY A TRIPLE");
    expect(calloutPool("en")).toContain("MOM GET THE CAMERA");
    expect(finaleCallout(3, "en")).toBe("100% MLG");
  });
});
