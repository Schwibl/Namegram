# Namegram

Compose EN or RU sentences strictly from the letters of your name. A Rust engine serves curated glossaries, a live letter rack, and optional Gemini Flash morphology.

## What it does

1. Enter a Latin or Cyrillic name.
2. Pick noun, verb, and adjective chips, or type into the sentence tray.
3. Each letter can be used only as many times as it appears in the name.
4. Spaces, hyphens, and punctuation are ignored while matching.
5. Russian `ё` folds to `е`. The UI says so when a name contains `ё`.
6. When every letter is used, Namegram celebrates and offers a copy button.

## Architecture

* `src/` holds the shared Rust engine: normalization, multiset budget, dictionary loader, lookup, and LLM candidate filtering.
* `api/*.rs` are Vercel Functions on the native Rust runtime (`vercel_runtime` 2.x, Fluid compute). Each handler is a `[[bin]]` in `Cargo.toml`.
* `data/en.bin` and `data/ru.bin` are compact `NGRM` assets embedded with `include_bytes!` and parsed once into a `OnceLock`.
* `web/` is a Vite + React + TypeScript UI that builds to `dist/`.
* `POST /api/morph` asks Gemini Flash only for the next grammatical slot, then Rust inflects glossary lemmas and drops any form that needs an unavailable letter.

### Endpoints

* `GET /api/health` returns `ok`, glossary counts, and `morphConfigured`.
* `POST /api/words` accepts `{ name, lang, usedText, query, offset, limit }` and returns remaining tiles, grouped chips, totals, `elapsedUs`, and `dictionarySize`.
* `POST /api/validate` checks `{ name, lang, text }` and reports excess letters.
* `POST /api/morph` accepts `{ lang, sentence }` and returns a tiny grammatical target for the next noun, verb, and adjective.

Chip payloads are paginated. Default page size is 48 per group. Search and load more keep responses small.

## Glossaries

English uses Open English WordNet 2026 (CC BY 4.0), curated with the MIT FrequencyWords list:

* nouns: 15967 lemmas, 21715 surface forms
* verbs: 4834 lemmas, 13212 surface forms
* adjectives: 6740 lemmas, 7886 surface forms
* prepositions: 61

Russian uses OpenRussian (CC BY-SA 4.0), curated with the MIT FrequencyWords list:

* nouns: 7202 lemmas, 58291 surface forms
* verbs: 3654 lemmas, 45732 surface forms
* adjectives: 1941 lemmas, 27751 surface forms
* prepositions: 52

Full attribution is in `NOTICE.md`. Rebuild with `python3 scripts/build_dicts.py`.

Arcade meme VFX credits are in `CREDITS.md`.

## Environment

* `GEMINI_API_KEY` enables morphology. If it is unset, `/api/morph` returns `configured: false` and the game stays playable.
* `GEMINI_MODEL` optional. Default: `gemini-3.5-flash-lite`.

Copy `.env.example` to `.env` for local secrets. Never commit `.env`.

## Local development

```bash
cargo run --bin local
npm install
npm run dev
```

The Rust server listens on `http://127.0.0.1:3001`. Vite proxies `/api` there.

You can also run `vercel dev` after installing the Vercel CLI.

## Checks

```bash
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
npm run typecheck
npm test
npm run build
```

## Vercel

1. Import the GitHub repo.
2. Set `GEMINI_API_KEY` and optionally `GEMINI_MODEL`.
3. Deploy. `vercel.json` builds the Vite app into `dist/` and serves `/api/*` from the Rust functions.

`Cargo.lock` is committed. `target/` is ignored.
