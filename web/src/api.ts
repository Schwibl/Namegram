import type { HealthResponse, Lang, MorphResponse, MorphTarget, WordsResponse } from "./types";
import type { BoardCat, CardQueries } from "./sentence";

const morphCache = new Map<string, MorphResponse>();

async function post<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal,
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
  offset?: number;
  limit: number;
  pos?: BoardCat;
  offsets?: Partial<Record<BoardCat, number>>;
  seeds?: Partial<Record<BoardCat, number>>;
  target?: MorphTarget;
  signal?: AbortSignal;
}): Promise<WordsResponse> {
  return post<WordsResponse>(
    "/api/words",
    {
      name: input.name,
      lang: input.lang,
      usedText: input.usedText,
      queryNouns: input.queries.noun,
      queryVerbs: input.queries.verb,
      queryAdjectives: input.queries.adj,
      queryPrepositions: input.queries.prep,
      offset: input.offset ?? 0,
      limit: input.limit,
      offsetNouns: input.offsets?.noun ?? 0,
      offsetVerbs: input.offsets?.verb ?? 0,
      offsetAdjectives: input.offsets?.adj ?? 0,
      offsetPrepositions: input.offsets?.prep ?? 0,
      pos: input.pos ?? "",
      seedNouns: input.seeds?.noun ?? 0,
      seedVerbs: input.seeds?.verb ?? 0,
      seedAdjectives: input.seeds?.adj ?? 0,
      seedPrepositions: input.seeds?.prep ?? 0,
      target: input.target,
    },
    input.signal,
  );
}

export async function fetchMorph(input: { lang: Lang; sentence: string }): Promise<MorphResponse> {
  const key = `${input.lang}:${input.sentence.trim().toLowerCase()}`;
  const hit = morphCache.get(key);
  if (hit) return hit;
  const payload = await post<MorphResponse>("/api/morph", input);
  morphCache.set(key, payload);
  return payload;
}
