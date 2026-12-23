EN_PREPS = [
    "about",
    "above",
    "across",
    "after",
    "against",
    "along",
    "amid",
    "among",
    "around",
    "as",
    "at",
    "before",
    "behind",
    "below",
    "beneath",
    "beside",
    "besides",
    "between",
    "beyond",
    "by",
    "despite",
    "down",
    "during",
    "except",
    "for",
    "from",
    "in",
    "inside",
    "into",
    "like",
    "near",
    "of",
    "off",
    "on",
    "onto",
    "opposite",
    "out",
    "outside",
    "over",
    "past",
    "per",
    "plus",
    "round",
    "since",
    "than",
    "through",
    "throughout",
    "till",
    "to",
    "toward",
    "towards",
    "under",
    "underneath",
    "until",
    "unto",
    "up",
    "upon",
    "via",
    "with",
    "within",
    "without",
]

RU_PREPS = [
    "в",
    "во",
    "на",
    "к",
    "ко",
    "с",
    "со",
    "о",
    "об",
    "обо",
    "у",
    "от",
    "ото",
    "из",
    "изо",
    "за",
    "по",
    "до",
    "при",
    "про",
    "без",
    "безо",
    "для",
    "над",
    "надо",
    "под",
    "подо",
    "перед",
    "передо",
    "через",
    "меж",
    "между",
    "около",
    "после",
    "кроме",
    "среди",
    "вокруг",
    "против",
    "сквозь",
    "благодаря",
    "согласно",
    "вопреки",
    "вместо",
    "внутри",
    "вне",
    "ради",
    "близ",
    "вдоль",
    "поперек",
    "насчет",
    "из-за",
    "из-под",
]


def prep_ok(word, alphabet, allow_hyphen):
    if not word:
        return False
    letters = word.replace("-", "") if allow_hyphen else word
    if not letters or any(ch not in alphabet for ch in letters):
        return False
    if allow_hyphen and word.count("-") > 1:
        return False
    if allow_hyphen and ("-" in word) and (word.startswith("-") or word.endswith("-") or "--" in word):
        return False
    return 1 <= len(letters) <= 18


def prep_group(words, alphabet, freq, allow_hyphen):
    chosen = []
    seen = set()
    for raw in words:
        lemma = raw.lower().replace("ё", "е")
        if lemma in seen or not prep_ok(lemma, alphabet, allow_hyphen):
            continue
        seen.add(lemma)
        rank = freq.get(lemma.replace("-", ""), freq.get(lemma, 40000))
        chosen.append((lemma, rank, 0, {0: lemma}))
    return chosen
