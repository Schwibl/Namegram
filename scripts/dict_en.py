import os
import re
import zipfile

from dict_io import DATA, EN_ALPHA, SOURCES, fetch, load_freq, pack_dict, sort_words
from en_forms import EN_CLOSED, en_paradigm, invert_exc
from preps import EN_PREPS, prep_group
from skip_words import skip_en


def wordnet_lemmas(path):
    words = []
    with open(path, encoding="utf-8", errors="replace") as handle:
        for line in handle:
            if line.startswith("  "):
                continue
            words.append(line.split(" ", 1)[0])
    return words


def wordnet_exceptions(path):
    mapping = {}
    with open(path, encoding="utf-8", errors="replace") as handle:
        for line in handle:
            parts = line.split()
            if len(parts) >= 2:
                mapping.setdefault(parts[0].lower(), []).append(parts[1].lower())
    return mapping


def en_ok(word):
    return bool(re.fullmatch(r"[a-z]+", word)) and 2 <= len(word) <= 16


def build_en(cache):
    zip_path = fetch("oewn", SOURCES["oewn"], os.path.join(cache, "english-wordnet-2026.zip"))
    extract = os.path.join(cache, "oewn2026")
    if not os.path.isdir(extract):
        with zipfile.ZipFile(zip_path) as zf:
            zf.extractall(cache)
    freq = load_freq(fetch("en_freq", SOURCES["en_freq"], os.path.join(cache, "en_50k.txt")))
    noun_exc = invert_exc(wordnet_exceptions(os.path.join(extract, "noun.exc")))
    verb_exc = invert_exc(wordnet_exceptions(os.path.join(extract, "verb.exc")))
    adj_exc = invert_exc(wordnet_exceptions(os.path.join(extract, "adj.exc")))
    lemmas = set(EN_CLOSED)
    for pos_name in ("noun", "verb", "adj", "adv"):
        path = os.path.join(extract, f"index.{pos_name}")
        if os.path.isfile(path):
            lemmas.update(word.lower() for word in wordnet_lemmas(path))
    groups = []
    for pos in ("noun", "verb", "adj"):
        chosen = []
        seen = set()
        for raw in wordnet_lemmas(os.path.join(extract, f"index.{pos}")):
            if raw[:1].isupper():
                continue
            lemma = raw.lower()
            if not en_ok(lemma) or skip_en(lemma) or lemma not in freq or lemma in seen:
                continue
            if pos == "noun" and (lemma in EN_CLOSED or any(lemma in {base + "s", base + "es"} for base in EN_CLOSED)):
                continue
            seen.add(lemma)
            forms = {
                slot: form
                for slot, form in en_paradigm(pos, lemma, noun_exc, verb_exc, adj_exc, freq, lemmas).items()
                if en_ok(form) or form == lemma
            }
            forms[0] = lemma
            chosen.append((lemma, freq[lemma], 0, forms))
        groups.append(sort_words(chosen))
    groups.append(sort_words(prep_group(EN_PREPS, EN_ALPHA, freq, False)))
    blob = pack_dict(0, EN_ALPHA, groups)
    out = os.path.join(DATA, "en.bin")
    with open(out, "wb") as handle:
        handle.write(blob)
    return [len(g) for g in groups], len(blob)
