import { useEffect, useRef } from "react";
import type { Copy } from "./copy";
import { displayWord } from "./sentence";
import type { Lang } from "./types";

export function Finale(props: {
  open: boolean;
  copy: Copy;
  lang: Lang;
  words: string[];
  meta: string;
  copied: boolean;
  reduced: boolean;
  onCopy: () => void;
  onReplay: () => void;
  onEdit: () => void;
}) {
  const copyRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!props.open) return;
    copyRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") props.onEdit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [props.open, props.onEdit]);

  if (!props.open) return null;
  return (
    <div className="victory is-open" role="dialog" aria-modal="true" aria-labelledby="victory-title">
      <div className="victory__frame">
        <div className="victory__card">
          <span className="victory__stamp">{props.copy.stamp}</span>
          <h2 className="victory__sentence" id="victory-title">
            {props.words.map((word, index) => (
              <span key={`${word}-${index}`} className="victory__word" style={{ animationDelay: `${index * 70}ms` }}>
                {displayWord(word, props.lang)}
              </span>
            ))}
          </h2>
          <div className="victory__meta">{props.meta}</div>
          <div className="victory__actions">
            <button ref={copyRef} type="button" className="btn btn--primary" onClick={props.onCopy}>
              {props.copied ? props.copy.copied : props.copy.copy}
            </button>
            {!props.reduced && (
              <button type="button" className="btn" onClick={props.onReplay}>
                {props.copy.replay}
              </button>
            )}
            <button type="button" className="btn" onClick={props.onEdit}>
              {props.copy.edit}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
