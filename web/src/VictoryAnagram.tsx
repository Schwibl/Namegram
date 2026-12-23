import { useEffect, useMemo, useState } from "react";
import { mapAnagramLetters, sentenceFromWords } from "./anagramMap";
import { cancelAnagramSlide, playAnagramSlide } from "./fx/anagramSlide";
import type { Lang } from "./types";

export function VictoryAnagram(props: {
  name: string;
  words: string[];
  lang: Lang;
  reduced: boolean;
  replayKey: number;
}) {
  const sentence = sentenceFromWords(props.words);
  const mapped = useMemo(() => mapAnagramLetters(props.name, sentence, props.lang), [props.name, sentence, props.lang]);
  const [landed, setLanded] = useState<Set<number>>(() => (props.reduced ? new Set(mapped.pairs.map((pair) => pair.destIndex)) : new Set()));

  useEffect(() => {
    const all = new Set(mapped.pairs.map((pair) => pair.destIndex));
    if (props.reduced) {
      setLanded(all);
      return;
    }
    setLanded(new Set());
    const root = document.querySelector(".victory.is-open");
    if (!(root instanceof HTMLElement)) return;
    void playAnagramSlide(root, mapped.pairs, (destIndex) => {
      setLanded((current) => {
        const next = new Set(current);
        next.add(destIndex);
        return next;
      });
    });
    return () => cancelAnagramSlide();
  }, [mapped, props.reduced, props.replayKey]);

  return (
    <div className="victory-anagram">
      <div className="victory-slide" aria-hidden="true" />
      <p className="victory-anagram__name">
        {mapped.source.map((glyph, index) => (
          <span
            key={`src-${index}`}
            className={glyph.letter ? "victory-anagram__source" : "victory-anagram__sep"}
            data-source-letter={glyph.letter ? index : undefined}
          >
            {glyph.ch}
          </span>
        ))}
      </p>
      <h2 className="victory__sentence victory-anagram__sentence" id="victory-title">
        {mapped.dest.map((glyph, index) => {
          const solid = !glyph.letter || props.reduced || landed.has(index);
          return (
            <span
              key={`dst-${index}`}
              className={`victory-anagram__slot${solid ? " is-landed" : ""}${glyph.letter ? "" : " is-sep"}`}
              data-dest-letter={glyph.letter ? index : undefined}
            >
              {glyph.letter ? glyph.ch.toUpperCase() : glyph.ch === " " ? "\u00a0" : glyph.ch}
            </span>
          );
        })}
      </h2>
    </div>
  );
}
