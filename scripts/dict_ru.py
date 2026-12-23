import csv
import os
import re

from dict_io import DATA, RU_ALPHA, SOURCES, fetch, load_freq, pack_dict, sort_words
from skip_words import skip_ru

SKIP_RU_COLS = {
    "translations_en",
    "translations_de",
    "gender",
    "partner",
    "animate",
    "indeclinable",
    "sg_only",
    "pl_only",
    "aspect",
}


def ru_norm(word):
    return word.replace("'", "").replace("ё", "е").replace("Ё", "е").lower().strip()


def ru_ok(word):
    return bool(re.fullmatch(r"[а-я]+", word)) and 2 <= len(word) <= 18


def ru_forms(row):
    forms = set()
    for key, value in row.items():
        if not value or key in SKIP_RU_COLS:
            continue
        for part in re.split(r"[;/,]", value):
            word = ru_norm(part)
            if ru_ok(word):
                forms.add(word)
    return forms


def build_ru(cache):
    freq = load_freq(fetch("ru_freq", SOURCES["ru_freq"], os.path.join(cache, "ru_50k.txt")))
    groups = []
    files = (
        ("nouns", "nouns.csv"),
        ("verbs", "verbs.csv"),
        ("adjectives", "adjectives.csv"),
    )
    for key, filename in files:
        path = fetch(key, SOURCES[key], os.path.join(cache, filename))
        chosen = {}
        with open(path, encoding="utf-8") as handle:
            reader = csv.DictReader(handle, delimiter="\t")
            for row in reader:
                lemma = ru_norm(row.get("bare", ""))
                if not ru_ok(lemma) or skip_ru(lemma):
                    continue
                forms = ru_forms(row)
                forms.add(lemma)
                lemma_rank = freq.get(lemma, 40000)
                keep_lemma = lemma in freq or any(form in freq for form in forms)
                if keep_lemma:
                    chosen[lemma] = min(chosen.get(lemma, 65535), lemma_rank)
                for form in forms:
                    if form in freq and not skip_ru(form):
                        chosen[form] = min(chosen.get(form, 65535), freq[form])
        groups.append(sort_words(list(chosen.items())))
    blob = pack_dict(1, RU_ALPHA, groups)
    out = os.path.join(DATA, "ru.bin")
    with open(out, "wb") as handle:
        handle.write(blob)
    return [len(g) for g in groups], len(blob)
