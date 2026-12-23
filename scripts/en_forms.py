import re

EN_CLOSED = {
    "a", "am", "an", "are", "as", "at", "be", "been", "being", "by", "can", "could",
    "did", "do", "does", "doing", "done", "for", "from", "had", "has", "have", "he",
    "her", "here", "hers", "him", "his", "i", "if", "in", "is", "it", "its", "may",
    "me", "might", "must", "my", "no", "nor", "not", "of", "off", "on", "or", "our",
    "ours", "shall", "she", "should", "so", "than", "that", "the", "their", "them",
    "then", "there", "these", "they", "this", "those", "to", "too", "up", "us", "was",
    "we", "were", "what", "when", "where", "which", "who", "whom", "whose", "why",
    "will", "with", "would", "yes", "you", "your", "yours",
}

EN_NOUN_OK = {"will", "being", "can"}

EN_BOGUS = {
    "hes", "its", "whos", "theres", "heres", "haves", "ares", "ins", "yeses",
    "mays", "dos", "bes", "sos", "ans", "ams", "noes", "bing",
}

EN_FALSE_CMP = {
    "slaver", "loner", "liver", "downer", "bother", "outsider", "teenager",
    "founder", "opener", "porter", "slacker", "goner", "easter", "liter",
    "outer", "peter", "modest", "faber", "oliver", "homer",
}
EN_NO_CMP = {"out", "pet", "mod", "fab"}


def invert_exc(mapping):
    out = {}
    for form, lemmas in mapping.items():
        targets = lemmas if isinstance(lemmas, list) else [lemmas]
        for lemma in targets:
            out.setdefault(lemma, []).append(form)
    return out


def pluralize(word, irregulars):
    if irregulars:
        return irregulars[0]
    if word.endswith(("s", "x", "z", "ch", "sh")):
        return word + "es"
    if word.endswith("y") and len(word) > 1 and word[-2] not in "aeiou":
        return word[:-1] + "ies"
    return word + "s"


def past_form(word, irregulars):
    if irregulars:
        return irregulars[0]
    if word.endswith("e"):
        return word + "d"
    if word.endswith("y") and len(word) > 1 and word[-2] not in "aeiou":
        return word[:-1] + "ied"
    return word + "ed"


def ing_form(word, irregulars):
    for form in irregulars:
        if form.endswith("ing"):
            return form
    if word.endswith("ie"):
        return word[:-2] + "ying"
    if word.endswith("e") and not word.endswith("ee"):
        return word[:-1] + "ing"
    return word + "ing"


def third_form(word, irregulars):
    for form in irregulars:
        if form.endswith("s") and not form.endswith("ing"):
            return form
    if word in {"do", "go"}:
        return word + "es"
    return pluralize(word, [])


def compare_forms(word):
    if word.endswith("e"):
        return word + "r", word + "st"
    if word.endswith("y") and len(word) > 1 and word[-2] not in "aeiou":
        return word[:-1] + "ier", word[:-1] + "iest"
    return word + "er", word + "est"


def attested(form, lemma, freq, allowed):
    return bool(form) and form != lemma and (form in freq or form in allowed)


def syllables(word):
    count = 0
    prev = False
    for ch in word:
        is_vowel = ch in "aeiouy"
        if is_vowel and not prev:
            count += 1
        prev = is_vowel
    if word.endswith("e") and not word.endswith(("le", "ee")) and count > 1:
        count -= 1
    return max(count, 1)


def synthetic_adj(lemma, allowed):
    if allowed:
        return True
    count = syllables(lemma)
    if count <= 1:
        return True
    return count == 2 and lemma.endswith(("y", "er", "le", "ow"))


def strip_adj(word):
    word = word.lower().replace("_", "")
    return re.sub(r"\((a|p|ip)\)$", "", word)


def keep_adj(form, lemma, freq, allowed, ctx):
    if form in EN_FALSE_CMP or form in EN_BOGUS:
        return False
    if not attested(form, lemma, freq, allowed):
        return False
    if form in allowed:
        return True
    if lemma.endswith(("est", "er")) and form.startswith(lemma):
        return False
    if lemma in EN_NO_CMP or lemma in ctx["attr"]:
        return False
    if lemma in ctx["pert"] and lemma not in ctx["ants"]:
        return False
    if form in ctx["nouns"]:
        if not synthetic_adj(lemma, allowed):
            return False
        if lemma in ctx["ants"]:
            return True
        return form in ctx["gloss"].get(lemma, ())
    return True


def keep_form(form, lemma, freq, allowed, closed_only_exc, pos=""):
    if form in EN_BOGUS:
        return False
    if not attested(form, lemma, freq, allowed):
        return False
    if closed_only_exc and form not in allowed:
        return False
    if pos == "noun" and lemma in EN_CLOSED and lemma not in EN_NOUN_OK:
        return False
    return True


def en_paradigm(pos, lemma, noun_exc, verb_exc, adj_exc, freq, ctx):
    forms = {0: lemma}
    if pos == "noun":
        allowed = set(noun_exc.get(lemma, []))
        plural = pluralize(lemma, noun_exc.get(lemma, []))
        if keep_form(plural, lemma, freq, allowed, False, "noun"):
            forms[1] = plural
    elif pos == "verb":
        irreg = verb_exc.get(lemma, [])
        allowed = set(irreg)
        past = past_form(lemma, [f for f in irreg if not f.endswith("ing") and not f.endswith("s")])
        ing = ing_form(lemma, irreg)
        third = third_form(lemma, irreg)
        closed_only = lemma == "be"
        if keep_form(past, lemma, freq, allowed, closed_only, "verb"):
            forms[1] = past
        if keep_form(ing, lemma, freq, allowed, closed_only, "verb"):
            forms[2] = ing
        if keep_form(third, lemma, freq, allowed, closed_only, "verb"):
            forms[3] = third
    else:
        if lemma in EN_CLOSED or lemma in EN_NO_CMP or len(lemma) < 3:
            return forms
        irreg = adj_exc.get(lemma, [])
        allowed = set(irreg)
        cmp_, sup = compare_forms(lemma)
        if irreg:
            cmp_ = irreg[0]
        if len(irreg) > 1:
            sup = irreg[1]
        if keep_adj(cmp_, lemma, freq, allowed, ctx):
            forms[1] = cmp_
        if keep_adj(sup, lemma, freq, allowed, ctx):
            forms[2] = sup
    return forms
