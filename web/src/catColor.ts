import type { BoardCat } from "./sentence";

export const CAT_COLOR: Record<BoardCat | "morph" | "typed", string> = {
  noun: "#FF6B2C",
  verb: "#00D4B8",
  adj: "#FFD22B",
  prep: "#84A6FF",
  morph: "#FF4D8D",
  typed: "#F6F3EA",
};
