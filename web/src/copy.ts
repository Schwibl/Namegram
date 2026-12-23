import type { Lang } from "./types";

export type Copy = {
  title: string;
  subtitle: string;
  nameLabel: string;
  namePlaceholder: string;
  sentencePlaceholder: string;
  nouns: string;
  verbs: string;
  adjectives: string;
  nounsShort: string;
  verbsShort: string;
  adjectivesShort: string;
  search: string;
  loadMore: string;
  remaining: string;
  speed: string;
  left: (n: number) => string;
  morph: string;
  morphOff: string;
  morphEmpty: string;
  copy: string;
  copied: string;
  replay: string;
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
  namePlaceholder: "Ruslan Ershov",
  sentencePlaceholder: "Tap a chip or type available letters",
  nouns: "Nouns",
  verbs: "Verbs",
  adjectives: "Adjectives",
  nounsShort: "Nouns",
  verbsShort: "Verbs",
  adjectivesShort: "Adj",
  search: "Search chips",
  loadMore: "Load more",
  remaining: "Remaining letters",
  speed: "Rust lookup",
  left: (n) => `${n} left`,
  morph: "Shape shift",
  morphOff: "Morphology stays offline until GEMINI_API_KEY is set. Play stays fully open.",
  morphEmpty: "No legal variants fit the remaining letters.",
  copy: "Copy sentence",
  copied: "Copied!",
  replay: "Replay FX",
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
  namePlaceholder: "Руслан Ершов",
  sentencePlaceholder: "Нажми слово или введи доступные буквы",
  nouns: "Существительные",
  verbs: "Глаголы",
  adjectives: "Прилагательные",
  nounsShort: "Сущ.",
  verbsShort: "Глаг.",
  adjectivesShort: "Прил.",
  search: "Поиск слов",
  loadMore: "Ещё слова",
  remaining: "Осталось букв",
  speed: "Поиск Rust",
  left: (n) => `Осталось: ${n}`,
  morph: "Формы слова",
  morphOff: "Морфология выключена пока нет GEMINI_API_KEY. Игра работает полностью.",
  morphEmpty: "Нет законных форм на оставшиеся буквы.",
  copy: "Скопировать",
  copied: "Скопировано!",
  replay: "Повторить",
  edit: "Редактировать",
  stamp: "100% точная анаграмма",
  yoNote: "Буква ё считается как е.",
  emptyName: "Введите имя чтобы зажечь стойку.",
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
