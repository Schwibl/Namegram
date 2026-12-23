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
    return pluralize(word, [])


def compare_forms(word):
    if word.endswith("e"):
        return word + "r", word + "st"
    if word.endswith("y") and len(word) > 1 and word[-2] not in "aeiou":
        return word[:-1] + "ier", word[:-1] + "iest"
    return word + "er", word + "est"


def attested(form, lemma, freq, allowed):
    return bool(form) and form != lemma and (form in freq or form in allowed)


def independent(form, lemma, lemmas):
    return form != lemma and form in lemmas


def keep_form(form, lemma, freq, allowed, lemmas, closed_only_exc, pos=""):
    if not attested(form, lemma, freq, allowed):
        return False
    if closed_only_exc and form not in allowed:
        return False
    if form in allowed:
        return True
    if pos == "adj":
        if lemma.endswith(("est", "er")) and form.startswith(lemma):
            return False
        if independent(form, lemma, lemmas) and len(lemma) <= 3:
            return False
        if form in freq and lemma in freq and freq[form] < freq[lemma]:
            return False
        return True
    if independent(form, lemma, lemmas):
        return False
    return True


def en_paradigm(pos, lemma, noun_exc, verb_exc, adj_exc, freq, lemmas):
    forms = {0: lemma}
    closed = lemma in EN_CLOSED
    if pos == "noun":
        if closed:
            return forms
        allowed = set(noun_exc.get(lemma, []))
        plural = pluralize(lemma, noun_exc.get(lemma, []))
        if keep_form(plural, lemma, freq, allowed, lemmas, False):
            forms[1] = plural
    elif pos == "verb":
        irreg = verb_exc.get(lemma, [])
        allowed = set(irreg)
        past = past_form(lemma, [f for f in irreg if not f.endswith("ing") and not f.endswith("s")])
        ing = ing_form(lemma, irreg)
        third = third_form(lemma, irreg)
        if keep_form(past, lemma, freq, allowed, lemmas, closed, "verb"):
            forms[1] = past
        if keep_form(ing, lemma, freq, allowed, lemmas, closed, "verb"):
            forms[2] = ing
        if keep_form(third, lemma, freq, allowed, lemmas, closed, "verb"):
            forms[3] = third
    else:
        if closed or len(lemma) < 3:
            return forms
        irreg = adj_exc.get(lemma, [])
        allowed = set(irreg)
        cmp_, sup = compare_forms(lemma)
        if irreg:
            cmp_ = irreg[0]
        if len(irreg) > 1:
            sup = irreg[1]
        if keep_form(cmp_, lemma, freq, allowed, lemmas, False, "adj"):
            forms[1] = cmp_
        if keep_form(sup, lemma, freq, allowed, lemmas, False, "adj"):
            forms[2] = sup
    return forms
