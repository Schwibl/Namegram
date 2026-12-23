import { useEffect, useMemo, useState } from "react";
import { mapAnagramLetters, sentenceFromWords, splitWords, type Glyph } from "./anagramMap";
import { cancelAnagramSlide, playAnagramSlide } from "./fx/anagramSlide";
import type { Lang } from "./types";
import { fitVictoryText } from "./victoryFit";

function renderGlyphs(
  glyphs: Glyph[],
  kind: "source" | "dest",
  landed: Set<number>,
  unmatched: Set<number>,
  reduced: boolean,
) {
  return splitWords(glyphs).map((group, groupIndex) => (
    <span key={`${kind}-word-${groupIndex}`} className="victory-anagram__word">
      {glyphs.slice(group.start, group.end).map((glyph, offset) => {
        const index = group.start + offset;
        const solid = kind === "source" || !glyph.letter || reduced || landed.has(index) || unmatched.has(index);
        return (
          <span
            key={`${kind}-${index}`}
            className={
              kind === "source"
                ? glyph.letter
                  ? "victory-anagram__source"
                  : "victory-anagram__sep"
                : `victory-anagram__slot${solid ? " is-landed" : ""}${glyph.letter ? "" : " is-sep"}`
            }
            data-source-letter={kind === "source" && glyph.letter ? index : undefined}
            data-dest-letter={kind === "dest" && glyph.letter ? index : undefined}
          >
            {kind === "dest" && glyph.letter ? glyph.ch.toUpperCase() : glyph.ch}
          </span>
        );
      })}
    </span>
  ));
}

export function VictoryAnagram(props: {
  name: string;
  words: string[];
  lang: Lang;
  reduced: boolean;
  replayKey: number;
}) {
  const sentence = sentenceFromWords(props.words);
  const mapped = useMemo(() => mapAnagramLetters(props.name, sentence, props.lang), [props.name, sentence, props.lang]);
  const matched = useMemo(() => new Set(mapped.pairs.map((pair) => pair.destIndex)), [mapped]);
  const unmatched = useMemo(() => {
    const open = new Set<number>();
    mapped.dest.forEach((glyph, index) => {
      if (glyph.letter && !matched.has(index)) open.add(index);
    });
    return open;
  }, [mapped, matched]);
  const [landed, setLanded] = useState<Set<number>>(() => (props.reduced ? new Set(mapped.dest.flatMap((glyph, index) => (glyph.letter ? [index] : []))) : new Set(unmatched)));

  useEffect(() => {
    const all = new Set(mapped.dest.flatMap((glyph, index) => (glyph.letter ? [index] : [])));
    const root = document.querySelector(".victory.is-open");
    const fit = () => {
      if (root instanceof HTMLElement) fitVictoryText(root);
    };
    void (document.fonts?.ready ?? Promise.resolve()).then(fit);
    window.addEventListener("resize", fit);
    if (props.reduced) {
      setLanded(all);
      return () => window.removeEventListener("resize", fit);
    }
    setLanded(new Set(unmatched));
    if (!(root instanceof HTMLElement)) return () => window.removeEventListener("resize", fit);
    void playAnagramSlide(root, mapped.pairs, (destIndex) => {
      setLanded((current) => {
        const next = new Set(current);
        next.add(destIndex);
        return next;
      });
    });
    return () => {
      window.removeEventListener("resize", fit);
      cancelAnagramSlide();
    };
  }, [mapped, unmatched, props.reduced, props.replayKey]);

  return (
    <div className="victory-anagram">
      <div className="victory-slide" aria-hidden="true" />
      <p className="victory-anagram__name">{renderGlyphs(mapped.source, "source", landed, unmatched, props.reduced)}</p>
      <h2 className="victory__sentence victory-anagram__sentence" id="victory-title">
        {splitWords(mapped.dest).map((group, groupIndex) => (
          <span key={`dest-chunk-${groupIndex}`} className="victory-anagram__chunk">
            {groupIndex > 0 ? <span className="victory-anagram__slot is-sep is-landed">{"\u00a0"}</span> : null}
            <span className="victory-anagram__word">
              {mapped.dest.slice(group.start, group.end).map((glyph, offset) => {
                const index = group.start + offset;
                const solid = !glyph.letter || props.reduced || landed.has(index) || unmatched.has(index);
                return (
                  <span
                    key={`dst-${index}`}
                    className={`victory-anagram__slot${solid ? " is-landed" : ""}${glyph.letter ? "" : " is-sep"}`}
                    data-dest-letter={glyph.letter ? index : undefined}
                  >
                    {glyph.letter ? glyph.ch.toUpperCase() : glyph.ch}
                  </span>
                );
              })}
            </span>
          </span>
        ))}
      </h2>
    </div>
  );
}
