import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { fetchHealth, fetchMorph, fetchWords } from "./api";
import { ChipBoard } from "./ChipBoard";
import { copyFor } from "./copy";
import { Finale } from "./Finale";
import { playFinale } from "./fx/finale";
import { flyLetters, pulseTile } from "./fx/flyLetters";
import { formatLatency, heatLevel, prefersReducedMotion } from "./fx/motion";
import { bindCanvas, resizeCanvas, spawnSparks } from "./fx/particles";
import { applyUsed, blockReason, normalizeLetters, yoFolded } from "./letters";
import { LetterRack } from "./LetterRack";
import { usedText, type Cat, type Placed } from "./sentence";
import { TopBar } from "./TopBar";
import { Tray } from "./Tray";
import type { Lang, MorphResponse, WordsResponse } from "./types";

const CAT_COLOR: Record<Cat, string> = {
  noun: "#FF6B2C",
  verb: "#00D4B8",
  adj: "#FFD22B",
  morph: "#FF4D8D",
  typed: "#F6F3EA",
};

export function App() {
  const [lang, setLang] = useState<Lang>("en");
  const [name, setName] = useState("Ruslan Ershov");
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(48);
  const [tab, setTab] = useState<Cat>("noun");
  const [words, setWords] = useState<WordsResponse | null>(null);
  const [elapsedUs, setElapsedUs] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState("");
  const [morph, setMorph] = useState<MorphResponse | null>(null);
  const [morphBase, setMorphBase] = useState("");
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const copy = copyFor(lang);
  const sentence = usedText(placed, draft);
  const local = useMemo(() => applyUsed(name, sentence, lang), [name, sentence, lang]);
  const complete = local.totalLetters > 0 && local.valid && local.remainingLetters === 0 && placed.length + (draft ? 1 : 0) > 0;
  const heat = heatLevel(local.totalLetters - local.remainingLetters, local.totalLetters, local.remainingLetters);
  const reduced = typeof window !== "undefined" && prefersReducedMotion();

  useEffect(() => {
    if (canvasRef.current) bindCanvas(canvasRef.current);
    const onResize = () => resizeCanvas();
    window.addEventListener("resize", onResize);
    fetchHealth().catch(() => undefined);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!name.trim()) {
      setWords(null);
      return;
    }
    const handle = window.setTimeout(() => {
      fetchWords({ name, lang, usedText: sentence, query, offset: 0, limit })
        .then((payload) => {
          setWords(payload);
          setElapsedUs(payload.elapsedUs);
          setTick((value) => value + 1);
        })
        .catch(() => undefined);
    }, 80);
    return () => window.clearTimeout(handle);
  }, [name, lang, sentence, query, limit]);

  useEffect(() => {
    if (complete && !editing) playFinale(document.getElementById("tray"));
  }, [complete, editing]);

  useEffect(() => {
    if (!complete) setEditing(false);
  }, [complete]);

  function flashBlock(ch: string | null) {
    setBlocked(true);
    if (ch) {
      const reason = blockReason(name, ch, lang);
      setError(reason.missing ? copy.noLetter(reason.letter) : copy.exhausted(reason.letter, reason.total));
      pulseTile(reason.letter.toLowerCase(), "is-deny");
    }
    window.setTimeout(() => setBlocked(false), 360);
    window.setTimeout(() => setError(""), 1800);
  }

  function pickWord(word: string, cat: Cat, event: MouseEvent<HTMLButtonElement>) {
    const nextPlaced = [...placed, { text: word, cat }];
    const next = usedText(nextPlaced, "");
    if (!applyUsed(name, next, lang).valid) {
      flashBlock(null);
      return;
    }
    event.currentTarget.classList.remove("is-pop");
    void event.currentTarget.offsetWidth;
    event.currentTarget.classList.add("is-pop");
    const letters = normalizeLetters(word, lang);
    letters.forEach((letter) => pulseTile(letter, "is-squish"));
    flyLetters(letters, document.getElementById("tray"), CAT_COLOR[cat]);
    spawnSparks(event.clientX, event.clientY, CAT_COLOR[cat], 14);
    setPlaced(nextPlaced);
    setDraft("");
    setError("");
    fetchMorph({
      lang,
      sentence: next,
      word,
      remaining: applyUsed(name, next, lang).tiles.map((tile) => ({ letter: tile.letter, left: tile.left })),
    })
      .then((payload) => {
        setMorph(payload);
        setMorphBase(word);
      })
      .catch(() => undefined);
  }

  function commitDraft() {
    const word = draft.trim();
    if (!word) return;
    setPlaced((items) => [...items, { text: word, cat: "typed" }]);
    setDraft("");
  }

  return (
    <>
      <canvas ref={canvasRef} id="fx-canvas" aria-hidden="true" />
      <div className="fx-layer" aria-hidden="true">
        <div id="prism-sweep" className="prism-sweep" />
      </div>
      <div id="shockwave-a" className="shockwave" aria-hidden="true" />
      <div id="shockwave-b" className="shockwave shockwave--b" aria-hidden="true" />
      <main className="shell">
        <TopBar copy={copy} lang={lang} name={name} elapsedUs={elapsedUs} tick={tick} onLang={(next) => { setLang(next); setName((current) => { const defaults = ["Ruslan Ershov", "Руслан Ершов"]; return defaults.includes(current) ? (next === "ru" ? "Руслан Ершов" : "Ruslan Ershov") : current; }); setPlaced([]); setDraft(""); setError(""); setMorph(null); }} onName={(value) => { setName(value); setPlaced([]); setDraft(""); setError(""); setMorph(null); setLimit(48); }} />
        {(yoFolded(name, lang) || words?.yoFolded) && <p className="note">{copy.yoNote}</p>}
        <LetterRack tiles={local.tiles} title={copy.remaining} empty={copy.emptyName} leftLabel={copy.left(local.remainingLetters)} used={local.totalLetters - local.remainingLetters} total={local.totalLetters} heat={heat} />
        <Tray copy={copy} name={name} lang={lang} placed={placed} draft={draft} heat={heat} blocked={blocked} error={error} onDraft={setDraft} onCommitDraft={commitDraft} onBlock={flashBlock} onRemove={(index) => { const gone = placed[index]; normalizeLetters(gone.text, lang).forEach((letter) => pulseTile(letter, "is-refund")); setPlaced(placed.filter((_, i) => i !== index)); }} onUndo={() => { if (draft) setDraft(""); else setPlaced(placed.slice(0, -1)); }} onClear={() => { setPlaced([]); setDraft(""); }} />
        {morph && !morph.configured && <p className="note">{copy.morphOff}</p>}
        {morph?.configured && morph.suggestions.length === 0 && <p className="note">{copy.morphEmpty}</p>}
        <div className="search-box">
          <input value={query} placeholder={copy.search} onChange={(event) => { setQuery(event.target.value); setLimit(48); }} />
        </div>
        <ChipBoard words={words} copy={copy} lang={lang} tab={tab} morph={morph?.configured ? morph.suggestions : []} morphBase={morphBase} onTab={setTab} onPick={pickWord} onMore={() => setLimit((value) => value + 48)} />
      </main>
      <div className="sr-only" aria-live="polite">{complete ? copy.liveWin : copy.left(local.remainingLetters)}</div>
      <Finale open={complete && !editing} copy={copy} lang={lang} words={[...placed.map((item) => item.text), ...(draft ? [draft] : [])]} meta={copy.meta(name, local.totalLetters, formatLatency(elapsedUs))} copied={copied} reduced={reduced} onCopy={async () => { await navigator.clipboard.writeText(sentence.trim()); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }} onReplay={() => playFinale(document.getElementById("tray"))} onEdit={() => setEditing(true)} />
    </>
  );
}
