export type Lang = "en" | "ru";

export type LetterTile = {
  letter: string;
  total: number;
  left: number;
};

export type WordGroup = {
  items: string[];
  total: number;
  offset: number;
  limit: number;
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
  };
  totals: {
    nouns: number;
    verbs: number;
    adjectives: number;
  };
  elapsedUs: number;
  dictionarySize: number;
  yoFolded: boolean;
  valid: boolean;
};

export type MorphResponse = {
  configured: boolean;
  suggestions: string[];
  dropped: number;
  model: string;
};

export type HealthResponse = {
  ok: boolean;
  morphConfigured: boolean;
};
