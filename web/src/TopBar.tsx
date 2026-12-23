import type { Copy } from "./copy";
import { formatLatency } from "./fx/motion";
import type { Lang } from "./types";

export function TopBar(props: {
  copy: Copy;
  lang: Lang;
  name: string;
  elapsedUs: number | null;
  tick: number;
  onLang: (lang: Lang) => void;
  onName: (name: string) => void;
  onNameBlur: () => void;
  nameInputId: string;
}) {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand__mark" aria-hidden="true">
          NG
        </div>
        <div>
          <h1 className="brand__title">{props.copy.title}</h1>
          <div className="brand__sub">{props.copy.subtitle}</div>
        </div>
      </div>
      <label className="name-box" htmlFor={props.nameInputId}>
        <span className="name-box__label">{props.copy.nameLabel}</span>
        <input
          id={props.nameInputId}
          className="name-box__input"
          value={props.name}
          placeholder={props.copy.namePlaceholder}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => props.onName(event.target.value)}
          onBlur={props.onNameBlur}
        />
      </label>
      <div className="meta">
        <div className="lang-toggle" role="group" aria-label="Language">
          <button type="button" className="lang-btn" aria-pressed={props.lang === "en"} onClick={() => props.onLang("en")}>
            {props.copy.langEn}
          </button>
          <button type="button" className="lang-btn" aria-pressed={props.lang === "ru"} onClick={() => props.onLang("ru")}>
            {props.copy.langRu}
          </button>
        </div>
        <div className="latency-pill" title={props.copy.speed} aria-label={`${props.copy.speed}: ${formatLatency(props.elapsedUs)}`}>
          <span key={props.tick} className={`latency-dot ${props.tick > 0 ? "is-tick" : ""}`} aria-hidden="true" />
          <span>{formatLatency(props.elapsedUs)}</span>
        </div>
      </div>
    </header>
  );
}
