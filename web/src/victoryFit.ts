const FLOOR = 13;

export function shrinkUntil(start: number, floor: number, fits: (size: number) => boolean): number {
  let size = start;
  while (size > floor && !fits(size)) size -= 1;
  return Math.max(floor, size);
}

function wordOverflows(el: HTMLElement): boolean {
  const limit = el.clientWidth;
  if (el.scrollWidth > limit + 1) return true;
  return [...el.querySelectorAll<HTMLElement>(".victory-anagram__word")].some((word) => word.getBoundingClientRect().width > limit + 1);
}

function lineCount(el: HTMLElement): number {
  const words = [...el.querySelectorAll<HTMLElement>(".victory-anagram__word")];
  if (!words.length) return 1;
  const tops = new Set(words.map((word) => Math.round(word.getBoundingClientRect().top)));
  return tops.size;
}

function applySize(el: HTMLElement, size: number): void {
  el.style.fontSize = `${size}px`;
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
  nameSize = shrinkUntil(nameSize, FLOOR, (size) => {
    applySize(name, size);
    return !wordOverflows(name);
  });
  sentenceSize = shrinkUntil(sentenceSize, FLOOR, (size) => {
    applySize(sentence, size);
    return !wordOverflows(sentence);
  });
  const budget = Math.max(240, window.innerHeight - 32);
  const widthBudget = Math.max(200, window.innerWidth - 32);
  let guard = 0;
  while ((card.getBoundingClientRect().height > budget || card.getBoundingClientRect().width > widthBudget) && guard < 80) {
    const nameLines = lineCount(name);
    const sentenceLines = lineCount(sentence);
    const shrinkName = nameLines > sentenceLines || (nameLines === sentenceLines && name.getBoundingClientRect().height >= sentence.getBoundingClientRect().height);
    if (shrinkName && nameSize > FLOOR) {
      nameSize -= 1;
      applySize(name, nameSize);
    } else if (sentenceSize > FLOOR) {
      sentenceSize -= 1;
      applySize(sentence, sentenceSize);
    } else if (nameSize > FLOOR) {
      nameSize -= 1;
      applySize(name, nameSize);
    } else {
      break;
    }
    guard += 1;
  }
  return { nameSize, sentenceSize };
}
