import os
import re
import zipfile

from dict_io import DATA, EN_ALPHA, SOURCES, fetch, load_freq, pack_dict, sort_words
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
                mapping[parts[0].lower()] = parts[1].lower()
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
    groups = []
    for pos, exc_name in (("noun", "noun.exc"), ("verb", "verb.exc"), ("adj", "adj.exc")):
        lemmas = set()
        for raw in wordnet_lemmas(os.path.join(extract, f"index.{pos}")):
            if raw[:1].isupper():
                continue
            word = raw.lower()
            if en_ok(word) and not skip_en(word):
                lemmas.add(word)
        chosen = {}
        for lemma in lemmas:
            if lemma in freq:
                chosen[lemma] = freq[lemma]
        exceptions = wordnet_exceptions(os.path.join(extract, exc_name))
        for form, lemma in exceptions.items():
            if en_ok(form) and lemma in lemmas and form in freq and not skip_en(form):
                chosen[form] = freq[form]
        groups.append(sort_words(list(chosen.items())))
    blob = pack_dict(0, EN_ALPHA, groups)
    out = os.path.join(DATA, "en.bin")
    with open(out, "wb") as handle:
        handle.write(blob)
    return [len(g) for g in groups], len(blob)
