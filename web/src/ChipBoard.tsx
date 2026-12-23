import type { MouseEvent } from "react";
import { CatCard } from "./CatCard";
import type { CardLoad } from "./board";
import type { Copy } from "./copy";
import { compactCount } from "./format";
import { ShuffleIcon } from "./ShuffleIcon";
import { takeSentenceFocus } from "./focus";
import type { BoardCat, CardQueries } from "./sentence";
import type { Lang, WordsResponse } from "./types";

export function ChipBoard(props: {
  words: WordsResponse | null;
  copy: Copy;
  lang: Lang;
  tab: BoardCat;
  queries: CardQueries;
  loads: Record<BoardCat, CardLoad>;
  onTab: (tab: BoardCat) => void;
  onQuery: (cat: BoardCat, value: string) => void;
  onPick: (word: string, cat: BoardCat, event: MouseEvent<HTMLButtonElement>) => void;
  onNeedMore: (cat: BoardCat) => void;
  onRetry: (cat: BoardCat) => void;
  onShuffle: (cat: BoardCat, button: HTMLButtonElement) => void;
  onShuffleAll: (button: HTMLButtonElement) => void;
  shuffling: Record<BoardCat, boolean>;
  deals: Record<BoardCat, number>;
}) {
  if (!props.words) return null;
  const groups = [
    { key: "noun" as const, title: props.copy.nouns, short: props.copy.nounsShort, group: props.words.groups.nouns },
    { key: "verb" as const, title: props.copy.verbs, short: props.copy.verbsShort, group: props.words.groups.verbs },
    { key: "adj" as const, title: props.copy.adjectives, short: props.copy.adjectivesShort, group: props.words.groups.adjectives },
    { key: "prep" as const, title: props.copy.prepositions, short: props.copy.prepositionsShort, group: props.words.groups.prepositions },
  ];
  return (
    <div className="cards-board">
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
            <span>{item.short}</span>
            <span className="cat-tab__count">{compactCount(item.group.unfilteredTotal || item.group.available)}</span>
          </button>
        ))}
      </div>
      <section className="cards-grid">
        {groups.map((item) => (
          <CatCard
            key={item.key}
            cat={item.key}
            title={item.title}
            group={item.group}
            query={props.queries[item.key]}
            copy={props.copy}
            lang={props.lang}
            hidden={props.tab !== item.key}
            loading={props.loads[item.key].loading}
            error={props.loads[item.key].error}
            onQuery={(value) => props.onQuery(item.key, value)}
            onPick={props.onPick}
            onNeedMore={() => props.onNeedMore(item.key)}
            onRetry={() => props.onRetry(item.key)}
            onShuffle={(button) => props.onShuffle(item.key, button)}
            shuffling={props.shuffling[item.key]}
            dealKey={props.deals[item.key]}
          />
        ))}
        <button
          type="button"
          className="shuffle-all"
          aria-label={props.copy.shuffleAll}
          title={props.copy.shuffleAll}
          onClick={(event) => {
            props.onShuffleAll(event.currentTarget);
            takeSentenceFocus();
          }}
        >
          <ShuffleIcon size={22} />
        </button>
      </section>
    </div>
  );
}
