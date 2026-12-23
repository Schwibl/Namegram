import { useEffect, useRef, useState } from "react";
import type { Copy } from "./copy";
import { cancelAnagramSlide } from "./fx/anagramSlide";
import { cancelFinale } from "./fx/finale";
import type { Lang } from "./types";
import { VictoryAnagram } from "./VictoryAnagram";
import { VictoryMemes } from "./VictoryMemes";

export function Finale(props: {
  open: boolean;
  copy: Copy;
  lang: Lang;
  name: string;
  words: string[];
  meta: string;
  copied: boolean;
  reduced: boolean;
  onCopy: () => void;
  onPlayAgain: () => void;
  onReplay: () => void;
  onEdit: () => void;
}) {
  const copyRef = useRef<HTMLButtonElement>(null);
  const [replayKey, setReplayKey] = useState(0);
  useEffect(() => {
    if (!props.open) return;
    copyRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") props.onEdit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [props.open, props.onEdit]);
  useEffect(() => {
    if (!props.open) return;
    return () => {
      cancelFinale();
      cancelAnagramSlide();
    };
  }, [props.open]);

  if (!props.open) return null;
  return (
    <>
      <div className="victory-dim" aria-hidden="true" />
      <div className="victory is-open" role="dialog" aria-modal="true" aria-labelledby="victory-title">
        <VictoryMemes reduced={props.reduced} />
        <div className="victory__frame">
          <div className="victory__card">
            <span className="victory__stamp">{props.copy.stamp}</span>
            <VictoryAnagram name={props.name} words={props.words} lang={props.lang} reduced={props.reduced} replayKey={replayKey} />
            <div className="victory__meta">{props.meta}</div>
            <div className="victory__actions">
              <button ref={copyRef} type="button" className="btn btn--primary" onClick={props.onCopy}>
                {props.copied ? props.copy.copied : props.copy.copy}
              </button>
              <button type="button" className="btn btn--again" onClick={props.onPlayAgain}>
                {props.copy.playAgain}
              </button>
              <button type="button" className="btn" onClick={props.onEdit}>
                {props.copy.edit}
              </button>
              {!props.reduced && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    props.onReplay();
                    setReplayKey((value) => value + 1);
                  }}
                >
                  {props.copy.replay}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
