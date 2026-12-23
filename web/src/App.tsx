import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { fetchHealth, fetchMorph } from "./api";
import { CAT_COLOR } from "./catColor";
import { ChipBoard } from "./ChipBoard";
import { copyFor } from "./copy";
import { Finale } from "./Finale";
import { takeSentenceFocus } from "./focus";
import { cancelFinale, playFinale } from "./fx/finale";
import { flyLetters, pulseTile } from "./fx/flyLetters";
import { formatLatency, heatLevel, prefersReducedMotion } from "./fx/motion";
import { bindCanvas, resizeCanvas, spawnSparks } from "./fx/particles";
import { applyUsed, blockReason, normalizeLetters, yoFolded } from "./letters";
import { LetterRack } from "./LetterRack";
import { NameGate } from "./NameGate";
import { emptyQueries, usedText, type BoardCat, type CardQueries, type Placed } from "./sentence";
import { namePrompt, pickSampleName } from "./sampleNames";
import { playAllShuffle, playCardShuffle } from "./fx/shuffleFx";
import { playPickMeme, playTypedPick } from "./fx/memeFx";
import { preloadVfx } from "./fx/vfxAssets";
import { clearedPlay, finaleOpen } from "./playReset";
import { TopBar } from "./TopBar";
import { Tray } from "./Tray";
import { useBoard } from "./useBoard";
import type { Lang, MorphTarget } from "./types";

export function App() {
  const [lang, setLang] = useState<Lang>("en");
  const [name, setName] = useState("");
  const [sampleEn, setSampleEn] = useState(() => pickSampleName("en"));
  const [sampleRu, setSampleRu] = useState(() => pickSampleName("ru"));
  const [gateOpen, setGateOpen] = useState(true);
  const sampleName = lang === "ru" ? sampleRu : sampleEn;
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [draft, setDraft] = useState("");
  const [queries, setQueries] = useState<CardQueries>(emptyQueries);
  const [tab, setTab] = useState<BoardCat>("noun");
  const [tick, setTick] = useState(0);
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState("");
  const [target, setTarget] = useState<MorphTarget | undefined>(undefined);
  const [morphOff, setMorphOff] = useState(false);
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const copy = { ...copyFor(lang), namePlaceholder: namePrompt(copyFor(lang).namePrompt, sampleName) };
  const sentence = usedText(placed, draft);
  const local = useMemo(() => applyUsed(name, sentence, lang), [name, sentence, lang]);
  const complete = local.totalLetters > 0 && local.valid && local.remainingLetters === 0 && placed.length + (draft ? 1 : 0) > 0;
  const heat = heatLevel(local.totalLetters - local.remainingLetters, local.totalLetters, local.remainingLetters);
  const reduced = typeof window !== "undefined" && prefersReducedMotion();
  const board = useBoard({ name, lang, sentence, queries, target });
  const shuffling = {
    noun: board.seeds.noun !== 0,
    verb: board.seeds.verb !== 0,
    adj: board.seeds.adj !== 0,
    prep: board.seeds.prep !== 0,
  };
  const words = board.words;
  const elapsedUs = board.elapsedUs;

  useEffect(() => {
    document.documentElement.lang = lang;
    if (gateOpen) document.getElementById("name-input")?.focus();
  }, [gateOpen, lang]);

  useEffect(() => {
    if (canvasRef.current) bindCanvas(canvasRef.current);
    const onResize = () => resizeCanvas();
    window.addEventListener("resize", onResize);
    fetchHealth().catch(() => undefined);
    preloadVfx();
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => { if (elapsedUs !== null) setTick((value) => value + 1); }, [elapsedUs, words]);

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
    playPickMeme(event.clientX, event.clientY, CAT_COLOR[cat]);
    setPlaced(nextPlaced);
    setDraft("");
    setError("");
    takeSentenceFocus();
  }

  function commitDraft() {
    const word = draft.trim();
    if (!word) return;
    playTypedPick(CAT_COLOR.typed);
    setPlaced((items) => [...items, { text: word, cat: "typed" }]);
    setDraft("");
    takeSentenceFocus();
  }

  function resetPlay() {
    const next = clearedPlay();
    setPlaced(next.placed); setDraft(next.draft); setError(next.error);
    setTarget(next.target); setQueries(next.queries); setEditing(next.editing);
    cancelFinale();
  }

  function playAgain() {
    resetPlay();
    window.setTimeout(() => takeSentenceFocus(), 0);
    window.requestAnimationFrame(() => takeSentenceFocus());
  }

  function keepEditing() {
    cancelFinale();
    setEditing(true);
    window.setTimeout(() => takeSentenceFocus(), 0);
  }

  function switchLang(next: Lang) {
    if (next === lang) return;
    setLang(next);
    if (!name.trim()) {
      if (next === "en") setSampleEn((current) => pickSampleName("en", current));
      else setSampleRu((current) => pickSampleName("ru", current));
    }
    resetPlay();
    if (!name.trim()) {
      window.setTimeout(() => document.getElementById("name-input")?.focus(), 0);
    }
  }

  function startPlay() {
    if (!name.trim()) return;
    setGateOpen(false);
    window.setTimeout(() => takeSentenceFocus(), 0);
  }

  function browsePlay() {
    setGateOpen(false);
    window.setTimeout(() => {
      if (name.trim()) takeSentenceFocus();
      else document.getElementById("name-input")?.focus();
    }, 0);
  }

  return (
    <>
      <canvas ref={canvasRef} id="fx-canvas" aria-hidden="true" />
      <div className="fx-layer" aria-hidden="true"><div id="prism-sweep" className="prism-sweep" /></div>
      <div id="shockwave-a" className="shockwave" aria-hidden="true" />
      <div id="shockwave-b" className="shockwave shockwave--b" aria-hidden="true" />
      <div id="shockwave-c" className="shockwave" aria-hidden="true" />
      <main className="app-shell">
        <TopBar copy={copy} lang={lang} name={name} sampleName={sampleName} elapsedUs={elapsedUs} tick={tick} nameInputId={gateOpen ? "name-input-bar" : "name-input"} onLang={switchLang} onName={(value) => { setName(value); resetPlay(); }} onNameBlur={() => { if (name.trim()) takeSentenceFocus(); }} />
        <div className="rack-block">
          {(yoFolded(name, lang) || words?.yoFolded) && <p className="note">{copy.yoNote}</p>}
          <LetterRack tiles={local.tiles} title={copy.remaining} empty={copy.emptyName} leftLabel={copy.left(local.remainingLetters)} used={local.totalLetters - local.remainingLetters} total={local.totalLetters} heat={heat} />
        </div>
        <Tray copy={copy} name={name} lang={lang} placed={placed} draft={draft} heat={heat} blocked={blocked} error={error} onDraft={setDraft} onCommitDraft={commitDraft} onBlock={flashBlock} onRemove={(index) => { const gone = placed[index]; normalizeLetters(gone.text, lang).forEach((letter) => pulseTile(letter, "is-refund")); setPlaced(placed.filter((_, i) => i !== index)); takeSentenceFocus(); }} onUndo={() => { if (draft) setDraft(""); else setPlaced(placed.slice(0, -1)); takeSentenceFocus(); }} onClear={() => { setPlaced([]); setDraft(""); takeSentenceFocus(); }} onShuffleAll={(button) => { board.shuffleAll(); playAllShuffle(button); }} />
        <div className="cards-slot">
          {morphOff && <p className="note">{copy.morphOff}</p>}
          <ChipBoard words={words} copy={copy} lang={lang} tab={tab} queries={queries} loads={board.loads} onTab={(next) => { setTab(next); takeSentenceFocus(); }} onQuery={(cat, value) => { setQueries((current) => ({ ...current, [cat]: value })); }} onPick={pickWord} onNeedMore={(cat) => board.loadMore(cat)} onRetry={(cat) => board.loadMore(cat, true)} onShuffle={(cat, button) => { board.shuffleCard(cat); playCardShuffle(button, cat); }} onShuffleAll={(button) => { board.shuffleAll(); playAllShuffle(button); }} shuffling={shuffling} deals={board.deals} />
          <div className="sr-only" aria-live="polite">{Object.values(board.seeds).some((seed) => seed !== 0) ? copy.shuffled : ""}</div>
        </div>
      </main>
      <div className="sr-only" aria-live="polite">{complete ? copy.liveWin : copy.left(local.remainingLetters)}</div>
      <NameGate open={gateOpen} copy={copy} lang={lang} name={name} sampleName={sampleName} onName={(value) => { setName(value); resetPlay(); }} onLang={switchLang} onStart={startPlay} onBrowse={browsePlay} />
      <Finale open={finaleOpen(complete, editing)} copy={copy} lang={lang} name={name} words={[...placed.map((item) => item.text), ...(draft ? [draft] : [])]} meta={copy.meta(name, local.totalLetters, formatLatency(elapsedUs))} copied={copied} reduced={reduced} onCopy={async () => { await navigator.clipboard.writeText(sentence.trim()); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }} onPlayAgain={playAgain} onReplay={() => playFinale(document.getElementById("tray"))} onEdit={keepEditing} />
    </>
  );
}
