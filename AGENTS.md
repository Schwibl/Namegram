# Namegram

Playful EN/RU name anagram sentence builder. Rust engine and Vercel functions live beside a Vite React UI.

## Rules

* No code comments in source or tests.
* Every non generated source and test file stays at or under 200 lines.
* No em dashes or en dashes in code or copy. Russian copy uses zero dashes.
* Commit messages use `[area] Past-tense`.
* Never commit secrets or `.env`.
* Do not add shadcn/ui.

## Layout

* `src/` shared Rust engine: normalize, multiset budget, dictionary loader, lookup, morph filter.
* `api/` Vercel Rust handlers: health, words, validate, morph.
* `data/` compact `NGRM` glossary binaries loaded once per warm instance.
* `web/` Vite React TypeScript UI.
* `scripts/` glossary builders.

## Checks

* `cargo fmt --check`
* `cargo clippy --all-targets -- -D warnings`
* `cargo test`
* `npm run typecheck`
* `npm test`
* `npm run build`

## Runtime

* `GET /api/health`
* `POST /api/words`
* `POST /api/validate`
* `POST /api/morph` uses `GEMINI_API_KEY` and optional `GEMINI_MODEL`.
* Russian `ё` folds to `е` for matching.
