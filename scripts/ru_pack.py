import re


def ru_norm(word):
    return word.replace("'", "").replace("ё", "е").replace("Ё", "е").lower().strip()


def ru_ok(word):
    return bool(re.fullmatch(r"[а-я]+", word)) and 2 <= len(word) <= 18

NOUN_SLOTS = {
    "sg_nom": 0,
    "sg_gen": 1,
    "sg_dat": 2,
    "sg_acc": 3,
    "sg_inst": 4,
    "sg_prep": 5,
    "pl_nom": 6,
    "pl_gen": 7,
    "pl_dat": 8,
    "pl_acc": 9,
    "pl_inst": 10,
    "pl_prep": 11,
}

VERB_SLOTS = {
    "past_m": 1,
    "past_f": 2,
    "past_n": 3,
    "past_pl": 4,
    "presfut_sg1": 5,
    "presfut_sg2": 6,
    "presfut_sg3": 7,
    "presfut_pl1": 8,
    "presfut_pl2": 9,
    "presfut_pl3": 10,
    "imperative_sg": 11,
    "imperative_pl": 12,
}

ADJ_SLOTS = {
    "decl_m_nom": 0,
    "decl_m_gen": 1,
    "decl_m_dat": 2,
    "decl_m_acc": 3,
    "decl_m_inst": 4,
    "decl_m_prep": 5,
    "decl_f_nom": 6,
    "decl_f_gen": 7,
    "decl_f_dat": 8,
    "decl_f_acc": 9,
    "decl_f_inst": 10,
    "decl_f_prep": 11,
    "decl_n_nom": 12,
    "decl_n_gen": 13,
    "decl_n_dat": 14,
    "decl_n_acc": 15,
    "decl_n_inst": 16,
    "decl_n_prep": 17,
    "decl_pl_nom": 18,
    "decl_pl_gen": 19,
    "decl_pl_dat": 20,
    "decl_pl_acc": 21,
    "decl_pl_inst": 22,
    "decl_pl_prep": 23,
    "comparative": 24,
    "short_m": 25,
    "short_f": 26,
    "short_n": 27,
    "short_pl": 28,
    "superlative": 29,
}


def first_form(value):
    if not value:
        return ""
    part = re.split(r"[;/,]", value)[0]
    word = ru_norm(part)
    return word if ru_ok(word) else ""


RU_SPELL = re.compile(r"[жшчщ][яюы]|щ(ого|ому|ое|ой|ом|ою|ым|ыми|ых|ы)")


def ru_spelling_ok(word):
    if not word or RU_SPELL.search(word):
        return False
    if word.endswith("сья") or word.endswith("тсья"):
        return False
    return True


def ru_lemma_ok(kind, lemma):
    if not ru_ok(lemma) or not ru_spelling_ok(lemma):
        return False
    if kind == "verbs" and not lemma.endswith(("ться", "тись", "чь", "ти", "ть")):
        return False
    return True


def ru_form_ok(word, lemma, slot):
    if not ru_spelling_ok(word):
        return False
    if len(lemma) >= 5 and len(word) < 3:
        return False
    if word != lemma and lemma.startswith(word) and len(lemma) - len(word) >= 3:
        return False
    if slot == 0 and word != lemma:
        return False
    return True


def ru_paradigm(kind, row, lemma):
    forms = {0: lemma}
    slots = NOUN_SLOTS if kind == "nouns" else VERB_SLOTS if kind == "verbs" else ADJ_SLOTS
    for col, slot in slots.items():
        word = first_form(row.get(col, ""))
        if ru_form_ok(word, lemma, slot):
            forms[slot] = word
    gender = {"m": 1, "f": 2, "n": 3}.get((row.get("gender") or "").strip(), 0)
    return forms, gender
