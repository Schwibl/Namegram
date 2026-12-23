import { useRef } from "react";
import type { Copy } from "./copy";
import { caretAfterEdit, editDraft, spliceDraft } from "./draft";
import { displayWord, type Placed } from "./sentence";
import { ShuffleIcon } from "./ShuffleIcon";
import { takeSentenceFocus } from "./focus";
import type { Lang } from "./types";

export function Tray(props: {
  copy: Copy;
  name: string;
  lang: Lang;
  placed: Placed[];
  draft: string;
  heat: string;
  blocked: boolean;
  error: string;
  onDraft: (value: string) => void;
  onCommitDraft: () => void;
  onBlock: (ch: string | null) => void;
  onRemove: (index: number) => void;
  onUndo: () => void;
  onClear: () => void;
  onShuffleAll: (button: HTMLButtonElement) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  function commitCandidate(candidate: string, caret: number) {
    const result = editDraft(props.name, props.placed, candidate, props.lang);
    if (result.blocked) props.onBlock(result.blockedChar);
    props.onDraft(result.draft);
    const nextCaret = caretAfterEdit(candidate, result.draft, caret);
    requestAnimationFrame(() => {
      inputRef.current?.setSelectionRange(nextCaret, nextCaret);
    });
  }

  return (
    <section className={`tray ${props.blocked ? "is-shake" : ""}`} data-heat={props.heat} id="tray" aria-label={props.copy.remaining}>
      <div className="tray__words">
        {props.placed.map((item, index) => (
          <button
            key={`${item.text}-${index}`}
            type="button"
            className="placed-word is-pop"
            data-cat={item.cat}
            onClick={() => props.onRemove(index)}
          >
            {displayWord(item.text, props.lang)}
          </button>
        ))}
        <div className="tray__input-wrap">
          <label htmlFor="type-input" className="sr-only">
            {props.copy.sentencePlaceholder}
          </label>
          <input
            ref={inputRef}
            id="type-input"
            className="tray__input"
            value={props.draft}
            placeholder={props.copy.sentencePlaceholder}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => {
              const next = event.target.value;
              const caret = event.target.selectionStart ?? next.length;
              commitCandidate(next, caret);
            }}
            onKeyDown={(event) => {
              if (event.key === " " || event.key === "Enter") {
                event.preventDefault();
                props.onCommitDraft();
              }
              if (event.key === "Backspace" && props.draft.length === 0 && props.placed.length > 0) {
                event.preventDefault();
                props.onUndo();
              }
            }}
            onPaste={(event) => {
              event.preventDefault();
              const input = event.currentTarget;
              const start = input.selectionStart ?? props.draft.length;
              const end = input.selectionEnd ?? props.draft.length;
              const text = event.clipboardData.getData("text");
              const candidate = spliceDraft(props.draft, start, end, text);
              commitCandidate(candidate, start + text.length);
            }}
          />
        </div>
      </div>
      <div className="tray__bottom">
        <span className={`error-pill ${props.error ? "is-visible" : ""}`} role="alert">
          {props.error}
        </span>
        <div className="tray__actions">
          <button type="button" className="btn" disabled={props.placed.length === 0 && !props.draft} onClick={props.onUndo}>
            {props.copy.undo}
          </button>
          <button type="button" className="btn" disabled={props.placed.length === 0 && !props.draft} onClick={props.onClear}>
            {props.copy.clear}
          </button>
          <button
            type="button"
            className="shuffle-pill"
            aria-label={props.copy.shuffleAll}
            onClick={(event) => {
              props.onShuffleAll(event.currentTarget);
              takeSentenceFocus();
            }}
          >
            <ShuffleIcon size={16} />
            <span>{props.copy.shuffleShort}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
