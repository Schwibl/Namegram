export const MIN_FONT_PX = 13;

export function stepFont(size: number, floor = MIN_FONT_PX): number {
  return Math.max(floor, size - 1);
}

export function shrinkUntil(start: number, floor: number, fits: (size: number) => boolean): number {
  let size = start;
  while (size > floor && !fits(size)) size = stepFont(size, floor);
  return Math.max(floor, size);
}

export function widthShrinkTargets(nameWidest: number, sentenceWidest: number, maxTextWidth: number): { name: boolean; sentence: boolean } {
  return {
    name: nameWidest > maxTextWidth + 1,
    sentence: sentenceWidest > maxTextWidth + 1,
  };
}

function widestWord(el: HTMLElement): number {
  const words = [...el.querySelectorAll<HTMLElement>(".victory-anagram__word")];
  if (!words.length) return 0;
  return Math.max(...words.map((word) => word.getBoundingClientRect().width));
}

function lineCount(el: HTMLElement): number {
  const words = [...el.querySelectorAll<HTMLElement>(".victory-anagram__word")];
  if (!words.length) return 1;
  return new Set(words.map((word) => Math.round(word.getBoundingClientRect().top))).size;
}

function applySize(el: HTMLElement, size: number): void {
  el.style.fontSize = `${size}px`;
}

function maxTextWidth(card: HTMLElement): number {
  const style = getComputedStyle(card);
  const pad = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
  const cap = Math.min(654, window.innerWidth - 32);
  return Math.max(120, cap - pad);
}

export function fitVictoryText(root: HTMLElement): { nameSize: number; sentenceSize: number } {
  const name = root.querySelector(".victory-anagram__name");
  const sentence = root.querySelector(".victory-anagram__sentence");
  const card = root.querySelector(".victory__card");
  if (!(name instanceof HTMLElement) || !(sentence instanceof HTMLElement) || !(card instanceof HTMLElement)) {
    return { nameSize: 0, sentenceSize: 0 };
  }
  name.style.fontSize = "";
  sentence.style.fontSize = "";
  let nameSize = parseFloat(getComputedStyle(name).fontSize);
  let sentenceSize = parseFloat(getComputedStyle(sentence).fontSize);
  const textWidth = maxTextWidth(card);
  const targets = widthShrinkTargets(widestWord(name), widestWord(sentence), textWidth);
  if (targets.name) {
    nameSize = shrinkUntil(nameSize, MIN_FONT_PX, (size) => {
      applySize(name, size);
      return widestWord(name) <= textWidth + 1;
    });
  }
  if (targets.sentence) {
    sentenceSize = shrinkUntil(sentenceSize, MIN_FONT_PX, (size) => {
      applySize(sentence, size);
      return widestWord(sentence) <= textWidth + 1;
    });
  }
  const budget = Math.max(240, window.innerHeight - 32);
  let guard = 0;
  while (card.getBoundingClientRect().height > budget && guard < 80) {
    const nameLines = lineCount(name);
    const sentenceLines = lineCount(sentence);
    const shrinkName = nameLines > sentenceLines || (nameLines === sentenceLines && name.getBoundingClientRect().height >= sentence.getBoundingClientRect().height);
    if (shrinkName && nameSize > MIN_FONT_PX) {
      nameSize = stepFont(nameSize);
      applySize(name, nameSize);
    } else if (sentenceSize > MIN_FONT_PX) {
      sentenceSize = stepFont(sentenceSize);
      applySize(sentence, sentenceSize);
    } else if (nameSize > MIN_FONT_PX) {
      nameSize = stepFont(nameSize);
      applySize(name, nameSize);
    } else {
      break;
    }
    guard += 1;
  }
  return { nameSize, sentenceSize };
}
