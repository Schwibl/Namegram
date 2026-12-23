import { useEffect, type MouseEvent } from "react";
import { CardScroll } from "./CardScroll";
import type { Copy } from "./copy";
import { filterPlaceholder } from "./copy";
import { takeSentenceFocus } from "./focus";
import { formatCount } from "./format";
import { displayWord, type BoardCat } from "./sentence";
import { ShuffleIcon } from "./ShuffleIcon";
import { shuffleLabel } from "./copy";
import type { Chip, Lang, WordGroup } from "./types";

export function CatCard(props: {
  cat: BoardCat;
  title: string;
  group: WordGroup;
  query: string;
  copy: Copy;
  lang: Lang;
  hidden: boolean;
  loading: boolean;
  error: boolean;
  onQuery: (value: string) => void;
  onPick: (word: string, cat: BoardCat, event: MouseEvent<HTMLButtonElement>) => void;
  onNeedMore: () => void;
  onRetry: () => void;
  onShuffle: (button: HTMLButtonElement) => void;
  shuffling: boolean;
  dealKey: number;
}) {
  useEffect(() => {
    if (!props.dealKey) return;
    const card = document.querySelector(`.cat-card[data-cat="${props.cat}"]`);
    if (!card) return;
    card.classList.remove("is-deal");
    void (card as HTMLElement).offsetWidth;
    card.classList.add("is-deal");
    card.querySelectorAll<HTMLElement>(".chip").forEach((chip, index) => {
      chip.style.animationDelay = `${Math.min(index, 28) * 14}ms`;
    });
  }, [props.dealKey, props.group.items[0]?.text, props.cat]);
  const filtering = props.query.trim().length > 0;
  const pool = props.group.unfilteredTotal || props.group.available;
  const count = filtering
    ? `${formatCount(props.group.total)}/${formatCount(pool)}`
    : formatCount(pool);
  return (
    <section className={`cat-card cat-card--${props.cat} ${props.hidden ? "is-hidden-mobile" : ""}`} data-cat={props.cat}>
      <div className="cat-card__head">
        <h2 className="cat-card__title">
          <span className="cat-card__dot" aria-hidden="true" />
          {props.title}
        </h2>
        <span className="cat-card__count">{count}</span>
        <div className="card-filter">
          <input
            className="card-filter__input"
            type="search"
            value={props.query}
            placeholder={filterPlaceholder(props.copy, props.cat)}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => props.onQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Escape") return;
              event.preventDefault();
              if (props.query) props.onQuery("");
              else takeSentenceFocus();
            }}
          />
          {filtering && (
            <button
              type="button"
              className="card-filter__clear"
              aria-label={props.copy.clearFilter}
              onClick={() => {
                props.onQuery("");
                takeSentenceFocus();
              }}
            >
              x
            </button>
          )}
        </div>
        <button
          type="button"
          className={`card-shuffle ${props.shuffling ? "is-shuffling" : ""}`}
          aria-label={shuffleLabel(props.copy, props.cat)}
          onClick={(event) => {
            props.onShuffle(event.currentTarget);
            takeSentenceFocus();
          }}
        >
          <ShuffleIcon size={18} />
        </button>
      </div>
      <CardScroll
        watch={`${props.query}:${props.group.items.length}:${props.group.total}`}
        resetKey={`${props.lang}:${props.query}:${props.group.items[0]?.text ?? ""}:${props.group.total}`}
        hasMore={props.group.hasMore}
        loading={props.loading}
        onNeedMore={props.onNeedMore}
      >
        {filtering && props.group.items.length === 0 && !props.loading ? (
          <div className="card-empty">
            <p>{props.copy.noMatches}</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                props.onQuery("");
                takeSentenceFocus();
              }}
            >
              {props.copy.clearFilter}
            </button>
          </div>
        ) : (
          <div className="chip-grid">
            {props.group.items.map((chip) => (
              <ChipButton
                key={`${props.cat}-${chip.lemma}-${chip.text}`}
                chip={chip}
                cat={props.cat}
                lang={props.lang}
                onPick={props.onPick}
              />
            ))}
          </div>
        )}
        {props.loading && <div className="card-load" aria-label={props.copy.loading} />}
        {props.error && (
          <button type="button" className="btn retry-pill" onClick={props.onRetry}>
            {props.copy.retry}
          </button>
        )}
      </CardScroll>
    </section>
  );
}

function ChipButton(props: {
  chip: Chip;
  cat: BoardCat;
  lang: Lang;
  onPick: (word: string, cat: BoardCat, event: MouseEvent<HTMLButtonElement>) => void;
}) {
  const inflected = props.chip.text !== props.chip.lemma;
  return (
    <button
      type="button"
      className="chip"
      data-cat={props.cat}
      data-morph={inflected ? "true" : "false"}
      title={inflected ? props.chip.lemma : props.chip.text}
      onClick={(event) => props.onPick(props.chip.text, props.cat, event)}
    >
      {inflected && (
        <span className="chip__star" aria-hidden="true">
          ✦
        </span>
      )}
      <span>{displayWord(props.chip.text, props.lang)}</span>
      {inflected && <span className="chip__base">← {displayWord(props.chip.lemma, props.lang)}</span>}
    </button>
  );
}
