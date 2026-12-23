import type { HealthResponse, Lang, MorphResponse, MorphTarget, WordsResponse } from "./types";
import type { CardQueries } from "./sentence";

const morphCache = new Map<string, MorphResponse>();

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error("request failed");
  }
  return (await response.json()) as T;
}

export function fetchHealth(): Promise<HealthResponse> {
  return fetch("/api/health").then((response) => response.json() as Promise<HealthResponse>);
}

export function fetchWords(input: {
  name: string;
  lang: Lang;
  usedText: string;
  queries: CardQueries;
  offset: number;
  limit: number;
  target?: MorphTarget;
}): Promise<WordsResponse> {
  return post<WordsResponse>("/api/words", {
    name: input.name,
    lang: input.lang,
    usedText: input.usedText,
    queryNouns: input.queries.noun,
    queryVerbs: input.queries.verb,
    queryAdjectives: input.queries.adj,
    queryPrepositions: input.queries.prep,
    offset: input.offset,
    limit: input.limit,
    target: input.target,
  });
}

export async function fetchMorph(input: { lang: Lang; sentence: string }): Promise<MorphResponse> {
  const key = `${input.lang}:${input.sentence.trim().toLowerCase()}`;
  const hit = morphCache.get(key);
  if (hit) return hit;
  const payload = await post<MorphResponse>("/api/morph", input);
  morphCache.set(key, payload);
  return payload;
}
