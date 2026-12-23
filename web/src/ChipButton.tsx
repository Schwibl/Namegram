import type { MouseEvent } from "react";
import { displayWord, type BoardCat } from "./sentence";
import type { Chip, Lang } from "./types";

export function ChipButton(props: {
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
