import type { Lang } from "./types";
import type { BoardCat } from "./sentence";

export type Copy = {
  title: string;
  subtitle: string;
  nameLabel: string;
  namePlaceholder: string;
  namePrompt: string;
  namePromptShort: string;
  gateTitle: string;
  gateStart: string;
  gateBrowse: string;
  langGroup: string;
  sentencePlaceholder: string;
  nouns: string;
  verbs: string;
  adjectives: string;
  prepositions: string;
  nounsShort: string;
  verbsShort: string;
  adjectivesShort: string;
  prepositionsShort: string;
  filterNouns: string;
  filterVerbs: string;
  filterAdj: string;
  filterPrep: string;
  noMatches: string;
  clearFilter: string;
  loadMore: string;
  retry: string;
  loading: string;
  shuffleNouns: string;
  shuffleVerbs: string;
  shuffleAdj: string;
  shufflePrep: string;
  shuffleAll: string;
  shuffleShort: string;
  shuffled: string;
  remaining: string;
  speed: string;
  left: (n: number) => string;
  morph: string;
  morphOff: string;
  morphEmpty: string;
  copy: string;
  copied: string;
  replay: string;
  playAgain: string;
  edit: string;
  stamp: string;
  yoNote: string;
  emptyName: string;
  langEn: string;
  langRu: string;
  clear: string;
  undo: string;
  liveWin: string;
  noLetter: (ch: string) => string;
  exhausted: (ch: string, total: number) => string;
  meta: (name: string, total: number, ms: string) => string;
};

const EN: Copy = {
  title: "Namegram",
  subtitle: "Anagram arcade",
  nameLabel: "Name",
  namePlaceholder: "Enter a name",
  namePrompt: "Enter your full name, ex: ",
  namePromptShort: "ex: ",
  gateTitle: "Enter your name",
  gateStart: "Start",
  gateBrowse: "Browse dictionary",
  langGroup: "Language",
  sentencePlaceholder: "Tap a chip or type",
  nouns: "Nouns",
  verbs: "Verbs",
  adjectives: "Adjectives",
  prepositions: "Prepositions",
  nounsShort: "Nouns",
  verbsShort: "Verbs",
  adjectivesShort: "Adj",
  prepositionsShort: "Prep",
  filterNouns: "Filter nouns",
  filterVerbs: "Filter verbs",
  filterAdj: "Filter adj",
  filterPrep: "Filter prep",
  noMatches: "No matches",
  clearFilter: "Clear filter",
  loadMore: "Load more",
  retry: "Retry",
  loading: "Loading",
  shuffleNouns: "Shuffle nouns",
  shuffleVerbs: "Shuffle verbs",
  shuffleAdj: "Shuffle adjectives",
  shufflePrep: "Shuffle prepositions",
  shuffleAll: "Shuffle all categories",
  shuffleShort: "Shuffle",
  shuffled: "Words shuffled.",
  remaining: "Remaining letters",
  speed: "Rust lookup",
  left: (n) => `${n} left`,
  morph: "Shape shift",
  morphOff: "Morphology stays offline until GEMINI_API_KEY is set. Play stays fully open.",
  morphEmpty: "No legal variants fit the remaining letters.",
  copy: "Copy sentence",
  copied: "Copied!",
  replay: "Replay FX",
  playAgain: "Play again",
  edit: "Keep editing",
  stamp: "100% Exact Anagram",
  yoNote: "Yo is counted as ye.",
  emptyName: "Type a name to light up the rack.",
  langEn: "EN",
  langRu: "RU",
  clear: "Clear",
  undo: "Undo",
  liveWin: "Complete anagram. All letters used.",
  noLetter: (ch) => `No ${ch} left`,
  exhausted: (ch, total) => `No more ${ch} (${total}/${total} used)`,
  meta: (name, total, ms) => `${name} · ${total}/${total} letters · ${ms}`,
};

const RU: Copy = {
  title: "Namegram",
  subtitle: "Аркада анаграмм",
  nameLabel: "Имя",
  namePlaceholder: "Введите имя",
  namePrompt: "Введи полное имя, напр.: ",
  namePromptShort: "напр.: ",
  gateTitle: "Введи имя",
  gateStart: "Начать",
  gateBrowse: "Смотреть словарь",
  langGroup: "Язык",
  sentencePlaceholder: "Нажми слово или печатай",
  nouns: "Существительные",
  verbs: "Глаголы",
  adjectives: "Прилагательные",
  prepositions: "Предлоги",
  nounsShort: "Сущ.",
  verbsShort: "Глаг.",
  adjectivesShort: "Прил.",
  prepositionsShort: "Предл.",
  filterNouns: "Фильтр сущ.",
  filterVerbs: "Фильтр глаг.",
  filterAdj: "Фильтр прил.",
  filterPrep: "Фильтр предл.",
  noMatches: "Ничего не найдено",
  clearFilter: "Сбросить фильтр",
  loadMore: "Ещё слова",
  retry: "Повтор",
  loading: "Загрузка",
  shuffleNouns: "Перемешать существительные",
  shuffleVerbs: "Перемешать глаголы",
  shuffleAdj: "Перемешать прилагательные",
  shufflePrep: "Перемешать предлоги",
  shuffleAll: "Перемешать все категории",
  shuffleShort: "Микс",
  shuffled: "Слова перемешаны.",
  remaining: "Осталось букв",
  speed: "Поиск Rust",
  left: (n) => `Осталось: ${n}`,
  morph: "Формы слова",
  morphOff: "Морфология выключена, пока нет GEMINI_API_KEY. Игра работает полностью.",
  morphEmpty: "Нет законных форм на оставшиеся буквы.",
  copy: "Скопировать",
  copied: "Скопировано!",
  replay: "Ещё эффекты",
  playAgain: "Начать заново",
  edit: "Редактировать",
  stamp: "100% точная анаграмма",
  yoNote: "Буква ё считается как е.",
  emptyName: "Введите имя, чтобы зажечь стойку.",
  langEn: "EN",
  langRu: "RU",
  clear: "Очистить",
  undo: "Назад",
  liveWin: "Точная анаграмма. Все буквы использованы.",
  noLetter: (ch) => `Буквы «${ch}» нет в остатке`,
  exhausted: (ch, total) => `Все «${ch}» уже заняты (${total}/${total})`,
  meta: (name, total, ms) => `${name} · ${total}/${total} букв · ${ms}`,
};

export function copyFor(lang: Lang): Copy {
  return lang === "ru" ? RU : EN;
}

export function shuffleLabel(copy: Copy, cat: BoardCat): string {
  if (cat === "noun") return copy.shuffleNouns;
  if (cat === "verb") return copy.shuffleVerbs;
  if (cat === "adj") return copy.shuffleAdj;
  return copy.shufflePrep;
}

export function filterPlaceholder(copy: Copy, cat: BoardCat): string {
  if (cat === "noun") return copy.filterNouns;
  if (cat === "verb") return copy.filterVerbs;
  if (cat === "adj") return copy.filterAdj;
  return copy.filterPrep;
}
