import type { Copy } from "./copy";
import { filterIncoming } from "./letters";
import { displayWord, type Placed } from "./sentence";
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
}) {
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
            id="type-input"
            className="tray__input"
            value={props.draft}
            placeholder={props.copy.sentencePlaceholder}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => {
              const next = event.target.value;
              if (next.length < props.draft.length) {
                props.onDraft(next);
                return;
              }
              const added = next.slice(props.draft.length);
              const used = [...props.placed.map((item) => item.text), props.draft].join(" ");
              const filtered = filterIncoming(props.name, used, added, props.lang);
              if (filtered.blocked) props.onBlock(filtered.blockedChar);
              props.onDraft(props.draft + filtered.accepted);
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
              const text = event.clipboardData.getData("text");
              const used = [...props.placed.map((item) => item.text), props.draft].join(" ");
              const filtered = filterIncoming(props.name, used, text, props.lang);
              if (filtered.blocked) props.onBlock(filtered.blockedChar);
              props.onDraft(props.draft + filtered.accepted);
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
        </div>
      </div>
    </section>
  );
}
