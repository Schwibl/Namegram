export type Lang = "en" | "ru";

export type LetterTile = {
  letter: string;
  total: number;
  left: number;
};

export type Chip = {
  text: string;
  lemma: string;
};

export type WordGroup = {
  items: Chip[];
  total: number;
  available: number;
  unfilteredTotal: number;
  offset: number;
  limit: number;
  nextOffset: number;
  hasMore: boolean;
};

export type SlotTarget = {
  number?: string;
  case?: string;
  gender?: string;
  tense?: string;
  person?: string;
};

export type MorphTarget = {
  noun: SlotTarget;
  verb: SlotTarget;
  adj: SlotTarget;
};

export type WordsResponse = {
  remaining: LetterTile[];
  remainingLetters: number;
  totalLetters: number;
  usedLetters: number;
  groups: {
    nouns: WordGroup;
    verbs: WordGroup;
    adjectives: WordGroup;
    prepositions: WordGroup;
  };
  totals: {
    nouns: number;
    verbs: number;
    adjectives: number;
    prepositions: number;
  };
  elapsedUs: number;
  dictionarySize: number;
  yoFolded: boolean;
  valid: boolean;
  browse: boolean;
  target: MorphTarget;
};

export type MorphResponse = {
  configured: boolean;
  cached: boolean;
  source: "gemini" | "heuristic";
  target: MorphTarget;
  model: string;
};

export type HealthResponse = {
  ok: boolean;
  morphConfigured: boolean;
};
