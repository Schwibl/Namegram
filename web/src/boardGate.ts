import type { BoardCat } from "./sentence";

export type GateToken = {
  all: number;
  card: number;
};

export function createBoardGate() {
  let all = 0;
  const cards: Record<BoardCat, number> = { noun: 0, verb: 0, adj: 0, prep: 0 };
  return {
    bumpAll(): number {
      all += 1;
      (Object.keys(cards) as BoardCat[]).forEach((cat) => {
        cards[cat] += 1;
      });
      return all;
    },
    bumpCard(cat: BoardCat): GateToken {
      cards[cat] += 1;
      return { all, card: cards[cat] };
    },
    currentAll(): number {
      return all;
    },
    isAll(token: number): boolean {
      return token === all;
    },
    isCard(cat: BoardCat, token: GateToken): boolean {
      return token.all === all && token.card === cards[cat];
    },
  };
}
