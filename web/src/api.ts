import type { HealthResponse, Lang, MorphResponse, WordsResponse } from "./types";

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
  query: string;
  offset: number;
  limit: number;
}): Promise<WordsResponse> {
  return post<WordsResponse>("/api/words", input);
}

export function fetchMorph(input: {
  lang: Lang;
  sentence: string;
  word: string;
  remaining: { letter: string; left: number }[];
}): Promise<MorphResponse> {
  return post<MorphResponse>("/api/morph", input);
}
