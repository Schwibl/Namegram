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

export function useBoard(input: {
  name: string;
  lang: Lang;
  sentence: string;
  queries: CardQueries;
  target?: MorphTarget;
}) {
  const [words, setWords] = useState<WordsResponse | null>(null);
  const [loads, setLoads] = useState(idle);
  const wordsRef = useRef(words);
  const abortRef = useRef<Partial<Record<BoardCat | "all", AbortController>>>({});
  wordsRef.current = words;

  useEffect(() => {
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

  return { words, setWords, loads, loadMore, elapsedUs: words?.elapsedUs ?? null };
}
