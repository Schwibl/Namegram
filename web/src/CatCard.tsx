import type { MouseEvent } from "react";
import { CardScroll } from "./CardScroll";
import type { Copy } from "./copy";
import { filterPlaceholder } from "./copy";
import { takeSentenceFocus } from "./focus";
import { displayWord, type BoardCat } from "./sentence";
import type { Chip, Lang, WordGroup } from "./types";

export function CatCard(props: {
  cat: BoardCat;
  title: string;
  group: WordGroup;
  query: string;
  copy: Copy;
  lang: Lang;
  hidden: boolean;
  onQuery: (value: string) => void;
  onPick: (word: string, cat: BoardCat, event: MouseEvent<HTMLButtonElement>) => void;
  onMore: () => void;
}) {
  const filtering = props.query.trim().length > 0;
  const count = filtering ? `${props.group.total}/${props.group.available}` : `${props.group.available}`;
  const more = props.group.items.length < props.group.total;
  return (
    <section className={`cat-card ${props.hidden ? "is-hidden-mobile" : ""}`} data-cat={props.cat}>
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
      </div>
      <CardScroll watch={`${props.query}:${props.group.items.length}:${props.group.total}`}>
        {filtering && props.group.items.length === 0 ? (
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
        {more && (
          <button type="button" className="btn more-btn" onClick={props.onMore}>
            {props.copy.loadMore}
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
