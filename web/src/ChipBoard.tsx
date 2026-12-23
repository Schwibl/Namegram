import type { MouseEvent } from "react";
import type { Copy } from "./copy";
import { displayWord, type Cat } from "./sentence";
import type { Chip, Lang, WordsResponse } from "./types";

export function ChipBoard(props: {
  words: WordsResponse | null;
  copy: Copy;
  lang: Lang;
  tab: Cat;
  onTab: (tab: Cat) => void;
  onPick: (word: string, cat: Cat, event: MouseEvent<HTMLButtonElement>) => void;
  onMore: () => void;
}) {
  if (!props.words) return null;
  const groups = [
    { key: "noun" as const, title: props.copy.nouns, short: props.copy.nounsShort, group: props.words.groups.nouns },
    { key: "verb" as const, title: props.copy.verbs, short: props.copy.verbsShort, group: props.words.groups.verbs },
    { key: "adj" as const, title: props.copy.adjectives, short: props.copy.adjectivesShort, group: props.words.groups.adjectives },
  ];
  const moreAny = groups.some((item) => item.group.items.length < item.group.total);
  const active = groups.find((item) => item.key === props.tab) ?? groups[0];
  const moreTab = active.group.items.length < active.group.total;
  return (
    <>
      <div className="cat-tabs" role="tablist">
        {groups.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            className="cat-tab"
            data-cat={item.key}
            aria-selected={props.tab === item.key}
            onClick={() => props.onTab(item.key)}
          >
            {item.short}
          </button>
        ))}
      </div>
      <section className="groups">
        {groups.map((item) => (
          <div key={item.key} className={`group ${props.tab !== item.key ? "is-hidden-mobile" : ""}`} data-cat={item.key}>
            <div className="group__head">
              <h2 className="group__title">
                <span className="group__dot" aria-hidden="true" />
                {item.title}
              </h2>
              <span className="group__count">{item.group.total}</span>
            </div>
            <div className="chip-grid">
              {item.group.items.map((chip) => (
                <ChipButton
                  key={`${item.key}-${chip.lemma}-${chip.text}`}
                  chip={chip}
                  cat={item.key}
                  lang={props.lang}
                  onPick={props.onPick}
                />
              ))}
            </div>
          </div>
        ))}
      </section>
      {moreAny && (
        <button
          type="button"
          className={`btn more-btn ${moreTab ? "" : "more-btn--desktop"}`}
          onClick={props.onMore}
        >
          {props.copy.loadMore}
        </button>
      )}
    </>
  );
}

function ChipButton(props: {
  chip: Chip;
  cat: Cat;
  lang: Lang;
  onPick: (word: string, cat: Cat, event: MouseEvent<HTMLButtonElement>) => void;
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
