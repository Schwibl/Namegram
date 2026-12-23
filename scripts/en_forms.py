def invert_exc(mapping):
    out = {}
    for form, lemma in mapping.items():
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


def en_paradigm(pos, lemma, noun_exc, verb_exc, adj_exc):
    forms = {0: lemma}
    if pos == "noun":
        forms[1] = pluralize(lemma, noun_exc.get(lemma, []))
    elif pos == "verb":
        irreg = verb_exc.get(lemma, [])
        forms[1] = past_form(lemma, [f for f in irreg if not f.endswith("ing") and not f.endswith("s")])
        forms[2] = ing_form(lemma, irreg)
        forms[3] = third_form(lemma, irreg)
    else:
        irreg = adj_exc.get(lemma, [])
        cmp_, sup = compare_forms(lemma)
        forms[1] = irreg[0] if irreg else cmp_
        forms[2] = irreg[1] if len(irreg) > 1 else sup
    return forms
