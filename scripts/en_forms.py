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


def attested(form, lemma, freq, allowed):
    return bool(form) and form != lemma and (form in freq or form in allowed)


def en_paradigm(pos, lemma, noun_exc, verb_exc, adj_exc, freq):
    forms = {0: lemma}
    if pos == "noun":
        allowed = set(noun_exc.get(lemma, []))
        plural = pluralize(lemma, noun_exc.get(lemma, []))
        if attested(plural, lemma, freq, allowed):
            forms[1] = plural
    elif pos == "verb":
        irreg = verb_exc.get(lemma, [])
        allowed = set(irreg)
        past = past_form(lemma, [f for f in irreg if not f.endswith("ing") and not f.endswith("s")])
        ing = ing_form(lemma, irreg)
        third = third_form(lemma, irreg)
        if attested(past, lemma, freq, allowed):
            forms[1] = past
        if attested(ing, lemma, freq, allowed):
            forms[2] = ing
        if attested(third, lemma, freq, allowed):
            forms[3] = third
    else:
        irreg = adj_exc.get(lemma, [])
        allowed = set(irreg)
        cmp_, sup = compare_forms(lemma)
        if irreg:
            cmp_ = irreg[0]
        if len(irreg) > 1:
            sup = irreg[1]
        if attested(cmp_, lemma, freq, allowed):
            forms[1] = cmp_
        if attested(sup, lemma, freq, allowed):
            forms[2] = sup
    return forms
