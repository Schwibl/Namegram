import { useEffect, useRef } from "react";
import type { Copy } from "./copy";
import type { Lang } from "./types";

export function NameGate(props: {
  open: boolean;
  copy: Copy;
  lang: Lang;
  name: string;
  sampleName: string;
  onName: (name: string) => void;
  onLang: (lang: Lang) => void;
  onStart: () => void;
  onBrowse: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!props.open) return;
    inputRef.current?.focus();
  }, [props.open, props.lang]);

  if (!props.open) return null;
  const ready = props.name.trim().length > 0;
  return (
    <div className="name-gate" role="dialog" aria-modal="true" aria-labelledby="gate-title">
      <div className="name-gate__card">
        <p className="name-gate__brand">Namegram</p>
        <h2 id="gate-title" className="name-gate__title">
          {props.copy.gateTitle}
        </h2>
        <div className="gate-lang" role="radiogroup" aria-label={props.copy.langGroup}>
          <button
            type="button"
            className="gate-lang__btn"
            role="radio"
            aria-checked={props.lang === "en"}
            aria-pressed={props.lang === "en"}
            onClick={() => props.onLang("en")}
          >
            {props.copy.langEn}
          </button>
          <button
            type="button"
            className="gate-lang__btn"
            role="radio"
            aria-checked={props.lang === "ru"}
            aria-pressed={props.lang === "ru"}
            onClick={() => props.onLang("ru")}
          >
            {props.copy.langRu}
          </button>
        </div>
        <label className="name-gate__field" htmlFor="name-input">
          <span className="name-gate__label">{props.copy.nameLabel}</span>
          <input
            ref={inputRef}
            id="name-input"
            className="name-gate__input"
            value={props.name}
            placeholder={props.sampleName}
            aria-describedby="gate-hint"
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => props.onName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              if (ready) props.onStart();
            }}
          />
        </label>
        <p id="gate-hint" className="name-gate__hint">{props.copy.namePlaceholder}</p>
        <div className="name-gate__actions">
          <button type="button" className="name-gate__start" disabled={!ready} onClick={props.onStart}>
            {props.copy.gateStart}
          </button>
          <button type="button" className="name-gate__browse" onClick={props.onBrowse}>
            {props.copy.gateBrowse}
          </button>
        </div>
      </div>
    </div>
  );
}
