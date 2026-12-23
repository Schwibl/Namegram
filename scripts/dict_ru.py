import csv
import os
import re

from dict_io import DATA, RU_ALPHA, SOURCES, fetch, load_freq, pack_dict, sort_words
from preps import RU_PREPS, prep_group
from ru_pack import ru_lemma_ok, ru_paradigm
from skip_words import skip_ru


def ru_norm(word):
    return word.replace("'", "").replace("ё", "е").replace("Ё", "е").lower().strip()


def ru_ok(word):
    return bool(re.fullmatch(r"[а-я]+", word)) and 2 <= len(word) <= 18


def ru_forms(row):
    forms = set()
    for key, value in row.items():
        if not value or key in {
            "translations_en",
            "translations_de",
            "gender",
            "partner",
            "animate",
            "indeclinable",
            "sg_only",
            "pl_only",
            "aspect",
        }:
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
        chosen = []
        seen = set()
        with open(path, encoding="utf-8") as handle:
            reader = csv.DictReader(handle, delimiter="\t")
            for row in reader:
                lemma = ru_norm(row.get("bare", ""))
                if not ru_lemma_ok(key, lemma) or skip_ru(lemma) or lemma in seen:
                    continue
                forms = ru_forms(row)
                forms.add(lemma)
                if lemma not in freq and not any(form in freq for form in forms):
                    continue
                seen.add(lemma)
                paradigm, gender = ru_paradigm(key, row, lemma)
                chosen.append((lemma, freq.get(lemma, 40000), gender, paradigm))
        groups.append(sort_words(chosen))
    groups.append(sort_words(prep_group(RU_PREPS, RU_ALPHA, freq, True)))
    blob = pack_dict(1, RU_ALPHA, groups)
    out = os.path.join(DATA, "ru.bin")
    with open(out, "wb") as handle:
        handle.write(blob)
    return [len(g) for g in groups], len(blob)
