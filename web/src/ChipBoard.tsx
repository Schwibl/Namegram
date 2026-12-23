import type { MouseEvent } from "react";
import type { Copy } from "./copy";
import { displayWord, type Cat } from "./sentence";
import type { Lang, WordsResponse } from "./types";

export function ChipBoard(props: {
  words: WordsResponse | null;
  copy: Copy;
  lang: Lang;
  tab: Cat;
  morph: string[];
  morphBase: string;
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
  const more = groups.some((item) => item.group.items.length < item.group.total);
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
              {item.group.items.map((word) => (
                <button
                  key={`${item.key}-${word}`}
                  type="button"
                  className="chip"
                  data-cat={item.key}
                  onClick={(event) => props.onPick(word, item.key, event)}
                >
                  {displayWord(word, props.lang)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>
      {props.morph.length > 0 && (
        <section className="group" data-cat="morph">
          <div className="group__head">
            <h2 className="group__title">{props.copy.morph}</h2>
          </div>
          <div className="chip-grid">
            {props.morph.map((word) => (
              <button
                key={word}
                type="button"
                className="chip"
                data-morph="true"
                onClick={(event) => props.onPick(word, "morph", event)}
              >
                <span className="chip__star" aria-hidden="true">
                  ✦
                </span>
                <span>{displayWord(word, props.lang)}</span>
                {props.morphBase && (
                  <span className="chip__base">← {displayWord(props.morphBase, props.lang)}</span>
                )}
              </button>
            ))}
          </div>
        </section>
      )}
      {more && (
        <button type="button" className="btn more-btn" onClick={props.onMore}>
          {props.copy.loadMore}
        </button>
      )}
    </>
  );
}
