import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { fetchHealth, fetchMorph, fetchWords } from "./api";
import { ChipBoard } from "./ChipBoard";
import { copyFor } from "./copy";
import { Finale } from "./Finale";
import { takeSentenceFocus } from "./focus";
import { playFinale } from "./fx/finale";
import { flyLetters, pulseTile } from "./fx/flyLetters";
import { formatLatency, heatLevel, prefersReducedMotion } from "./fx/motion";
import { bindCanvas, resizeCanvas, spawnSparks } from "./fx/particles";
import { applyUsed, blockReason, normalizeLetters, yoFolded } from "./letters";
import { LetterRack } from "./LetterRack";
import { emptyQueries, usedText, type BoardCat, type CardQueries, type Placed } from "./sentence";
import { TopBar } from "./TopBar";
import { Tray } from "./Tray";
import type { Lang, MorphTarget, WordsResponse } from "./types";

const CAT_COLOR: Record<BoardCat | "morph" | "typed", string> = {
  noun: "#FF6B2C", verb: "#00D4B8", adj: "#FFD22B", prep: "#84A6FF", morph: "#FF4D8D", typed: "#F6F3EA",
};

export function App() {
  const [lang, setLang] = useState<Lang>("en");
  const [name, setName] = useState("Ruslan Ershov");
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [draft, setDraft] = useState("");
  const [queries, setQueries] = useState<CardQueries>(emptyQueries);
  const [limit, setLimit] = useState(48);
  const [tab, setTab] = useState<BoardCat>("noun");
  const [words, setWords] = useState<WordsResponse | null>(null);
  const [elapsedUs, setElapsedUs] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState("");
  const [target, setTarget] = useState<MorphTarget | undefined>(undefined);
  const [morphOff, setMorphOff] = useState(false);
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
    if (!name.trim()) { setWords(null); return; }
    const handle = window.setTimeout(() => {
      fetchWords({ name, lang, usedText: sentence, queries, offset: 0, limit, target })
        .then((payload) => { setWords(payload); setElapsedUs(payload.elapsedUs); setTick((value) => value + 1); })
        .catch(() => undefined);
    }, 80);
    return () => window.clearTimeout(handle);
  }, [name, lang, sentence, queries, limit, target]);

  useEffect(() => {
    if (!name.trim()) return;
    const handle = window.setTimeout(() => {
      fetchMorph({ lang, sentence })
        .then((payload) => { setMorphOff(!payload.configured); setTarget(payload.target); })
        .catch(() => undefined);
    }, 120);
    return () => window.clearTimeout(handle);
  }, [name, lang, sentence]);

  useEffect(() => { if (complete && !editing) playFinale(document.getElementById("tray")); }, [complete, editing]);
  useEffect(() => { if (!complete) setEditing(false); }, [complete]);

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

  function pickWord(word: string, cat: BoardCat, event: MouseEvent<HTMLButtonElement>) {
    const nextPlaced = [...placed, { text: word, cat }];
    const next = usedText(nextPlaced, "");
    if (!applyUsed(name, next, lang).valid) { flashBlock(null); return; }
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
    takeSentenceFocus();
  }

  function commitDraft() {
    const word = draft.trim();
    if (!word) return;
    setPlaced((items) => [...items, { text: word, cat: "typed" }]);
    setDraft("");
    takeSentenceFocus();
  }

  function resetPlay() {
    setPlaced([]);
    setDraft("");
    setError("");
    setTarget(undefined);
    setQueries(emptyQueries());
    setLimit(48);
  }

  return (
    <>
      <canvas ref={canvasRef} id="fx-canvas" aria-hidden="true" />
      <div className="fx-layer" aria-hidden="true"><div id="prism-sweep" className="prism-sweep" /></div>
      <div id="shockwave-a" className="shockwave" aria-hidden="true" />
      <div id="shockwave-b" className="shockwave shockwave--b" aria-hidden="true" />
      <main className="app-shell">
        <TopBar copy={copy} lang={lang} name={name} elapsedUs={elapsedUs} tick={tick} onLang={(next) => { setLang(next); setName((current) => { const defaults = ["Ruslan Ershov", "Руслан Ершов"]; return defaults.includes(current) ? (next === "ru" ? "Руслан Ершов" : "Ruslan Ershov") : current; }); resetPlay(); }} onName={(value) => { setName(value); resetPlay(); }} />
        <div className="rack-block">
          {(yoFolded(name, lang) || words?.yoFolded) && <p className="note">{copy.yoNote}</p>}
          <LetterRack tiles={local.tiles} title={copy.remaining} empty={copy.emptyName} leftLabel={copy.left(local.remainingLetters)} used={local.totalLetters - local.remainingLetters} total={local.totalLetters} heat={heat} />
        </div>
        <Tray copy={copy} name={name} lang={lang} placed={placed} draft={draft} heat={heat} blocked={blocked} error={error} onDraft={setDraft} onCommitDraft={commitDraft} onBlock={flashBlock} onRemove={(index) => { const gone = placed[index]; normalizeLetters(gone.text, lang).forEach((letter) => pulseTile(letter, "is-refund")); setPlaced(placed.filter((_, i) => i !== index)); takeSentenceFocus(); }} onUndo={() => { if (draft) setDraft(""); else setPlaced(placed.slice(0, -1)); takeSentenceFocus(); }} onClear={() => { setPlaced([]); setDraft(""); takeSentenceFocus(); }} />
        <div className="cards-slot">
          {morphOff && <p className="note">{copy.morphOff}</p>}
          <ChipBoard words={words} copy={copy} lang={lang} tab={tab} queries={queries} onTab={(next) => { setTab(next); takeSentenceFocus(); }} onQuery={(cat, value) => { setQueries((current) => ({ ...current, [cat]: value })); setLimit(48); }} onPick={pickWord} onMore={() => setLimit((value) => value + 48)} />
        </div>
      </main>
      <div className="sr-only" aria-live="polite">{complete ? copy.liveWin : copy.left(local.remainingLetters)}</div>
      <Finale open={complete && !editing} copy={copy} lang={lang} words={[...placed.map((item) => item.text), ...(draft ? [draft] : [])]} meta={copy.meta(name, local.totalLetters, formatLatency(elapsedUs))} copied={copied} reduced={reduced} onCopy={async () => { await navigator.clipboard.writeText(sentence.trim()); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }} onReplay={() => playFinale(document.getElementById("tray"))} onEdit={() => { setEditing(true); window.setTimeout(() => takeSentenceFocus(), 0); }} />
    </>
  );
}
