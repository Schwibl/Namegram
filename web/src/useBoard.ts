import { useEffect, useRef, useState } from "react";
import { fetchWords } from "./api";
import { PAGE_SIZE, groupKey, mergeGroup, replaceGroup, type CardLoad } from "./board";
import type { BoardCat, CardQueries } from "./sentence";
import type { Lang, MorphTarget, WordsResponse } from "./types";

const idle: Record<BoardCat, CardLoad> = {
  noun: { loading: false, error: false },
  verb: { loading: false, error: false },
  adj: { loading: false, error: false },
  prep: { loading: false, error: false },
};

const zeroSeeds: Record<BoardCat, number> = { noun: 0, verb: 0, adj: 0, prep: 0 };

function freshSeed(used: number[]): number {
  let seed = 0;
  while (seed === 0 || used.includes(seed)) seed = Math.floor(Math.random() * 0xffffffff) + 1;
  return seed;
}

export function useBoard(input: {
  name: string;
  lang: Lang;
  sentence: string;
  queries: CardQueries;
  target?: MorphTarget;
}) {
  const [words, setWords] = useState<WordsResponse | null>(null);
  const [loads, setLoads] = useState(idle);
  const [seeds, setSeeds] = useState(zeroSeeds);
  const [deals, setDeals] = useState(zeroSeeds);
  const wordsRef = useRef(words);
  const seedsRef = useRef(seeds);
  const bootRef = useRef({ name: input.name, lang: input.lang });
  const abortRef = useRef<Partial<Record<BoardCat | "all", AbortController>>>({});
  wordsRef.current = words;
  seedsRef.current = seeds;

  useEffect(() => {
    if (bootRef.current.name !== input.name || bootRef.current.lang !== input.lang) {
      bootRef.current = { name: input.name, lang: input.lang };
      seedsRef.current = zeroSeeds;
      setSeeds(zeroSeeds);
    }
    abortRef.current.all?.abort();
    const controller = new AbortController();
    abortRef.current.all = controller;
    const handle = window.setTimeout(() => {
      fetchWords({
        name: input.name,
        lang: input.lang,
        usedText: input.sentence,
        queries: input.queries,
        limit: PAGE_SIZE,
        seeds: seedsRef.current,
        target: input.target,
        signal: controller.signal,
      })
        .then((payload) => {
          setWords(payload);
          setLoads(idle);
        })
        .catch((error: unknown) => {
          if ((error as { name?: string }).name === "AbortError") return;
        });
    }, 100);
    return () => {
      window.clearTimeout(handle);
      controller.abort();
    };
  }, [input.name, input.lang, input.sentence, input.queries, input.target]);

  function loadMore(cat: BoardCat, retry = false) {
    const current = wordsRef.current;
    if (!current) return;
    const group = current.groups[groupKey(cat)];
    if (!retry && (!group.hasMore || loads[cat].loading)) return;
    abortRef.current[cat]?.abort();
    const controller = new AbortController();
    abortRef.current[cat] = controller;
    setLoads((state) => ({ ...state, [cat]: { loading: true, error: false } }));
    fetchWords({
      name: input.name,
      lang: input.lang,
      usedText: input.sentence,
      queries: input.queries,
      limit: PAGE_SIZE,
      pos: cat,
      offsets: { [cat]: group.nextOffset },
      seeds: seedsRef.current,
      target: input.target,
      signal: controller.signal,
    })
      .then((payload) => {
        const next = payload.groups[groupKey(cat)];
        setWords((prev) => (prev ? replaceGroup(prev, cat, mergeGroup(prev.groups[groupKey(cat)], next)) : payload));
        setLoads((state) => ({ ...state, [cat]: { loading: false, error: false } }));
      })
      .catch((error: unknown) => {
        if ((error as { name?: string }).name === "AbortError") return;
        setLoads((state) => ({ ...state, [cat]: { loading: false, error: true } }));
      });
  }

  function reloadCard(cat: BoardCat, seed: number) {
    abortRef.current[cat]?.abort();
    const controller = new AbortController();
    abortRef.current[cat] = controller;
    setLoads((state) => ({ ...state, [cat]: { loading: true, error: false } }));
    fetchWords({
      name: input.name,
      lang: input.lang,
      usedText: input.sentence,
      queries: input.queries,
      limit: PAGE_SIZE,
      pos: cat,
      seeds: { ...seedsRef.current, [cat]: seed },
      target: input.target,
      signal: controller.signal,
    })
      .then((payload) => {
        setWords((prev) => (prev ? replaceGroup(prev, cat, payload.groups[groupKey(cat)]) : payload));
        setLoads((state) => ({ ...state, [cat]: { loading: false, error: false } }));
      })
      .catch((error: unknown) => {
        if ((error as { name?: string }).name === "AbortError") return;
        setLoads((state) => ({ ...state, [cat]: { loading: false, error: true } }));
      });
  }

  function shuffleCard(cat: BoardCat) {
    const seed = freshSeed(Object.values(seedsRef.current));
    const next = { ...seedsRef.current, [cat]: seed };
    seedsRef.current = next;
    setSeeds(next);
    setDeals((state) => ({ ...state, [cat]: state[cat] + 1 }));
    reloadCard(cat, seed);
  }

  function shuffleAll() {
    const used: number[] = [];
    const next = { ...zeroSeeds };
    (["noun", "verb", "adj", "prep"] as BoardCat[]).forEach((cat) => {
      next[cat] = freshSeed(used);
      used.push(next[cat]);
    });
    seedsRef.current = next;
    setSeeds(next);
    setDeals((state) => ({
      noun: state.noun + 1,
      verb: state.verb + 1,
      adj: state.adj + 1,
      prep: state.prep + 1,
    }));
    (["noun", "verb", "adj", "prep"] as BoardCat[]).forEach((cat) => reloadCard(cat, next[cat]));
  }

  return { words, loads, seeds, deals, loadMore, shuffleCard, shuffleAll, elapsedUs: words?.elapsedUs ?? null };
}
