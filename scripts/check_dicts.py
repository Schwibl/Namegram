#!/usr/bin/env python3
import os
import struct
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DATA = os.path.join(ROOT, "data")

EN_KEEP = [
    "needs", "wills", "beings", "forwards", "things", "years", "hands",
    "going", "doing", "used", "seeing", "warmer", "cooler", "bigger",
    "better", "faster", "older", "younger", "smaller", "larger", "stronger",
    "longer", "shorter", "brighter", "darker", "greener", "stupider",
    "stupidest", "handsomest", "sincerest", "remotest", "curiouser",
    "solider", "damnedest", "awesomest",
]
EN_DROP = [
    "hes", "its", "haves", "noes", "ares", "sos", "ans", "bing",
]
EN_LINKS = {
    "needs": "need", "wills": "will", "beings": "being", "forwards": "forward",
    "things": "thing", "years": "year", "hands": "hand", "going": "go",
    "doing": "do", "used": "use", "seeing": "see", "warmer": "warm",
    "cooler": "cool", "bigger": "big", "better": "good", "greener": "green",
    "stupider": "stupid", "stupidest": "stupid", "handsomest": "handsome",
    "sincerest": "sincere", "remotest": "remote", "curiouser": "curious",
    "solider": "solid", "damnedest": "damned", "awesomest": "awesome",
}
EN_FALSE = {
    "slaver": "slav", "loner": "lone", "liver": "live", "downer": "down",
    "bother": "both", "outsider": "outside", "teenager": "teenage",
    "founder": "found", "opener": "open", "porter": "port", "slacker": "slack",
    "liter": "lit", "outer": "out", "peter": "pet", "modest": "mod",
    "faber": "fab", "oliver": "olive", "homer": "home",
}
RU_KEEP = [
    "парашют", "брошюра", "жюри", "плащом", "прыщом", "плющом", "мощой",
    "развлечься", "поберечься", "пересечься", "отвлечься", "отречься",
    "беречься", "увлечься", "улечься", "умер", "достиг", "возник", "исчез",
    "погиб", "уверен", "мал", "рад", "ел", "ем", "юн", "ал",
]
RU_DROP = [
    "постоялеца", "обломока", "двоек", "неподходящому", "неподходящое",
    "неподходящой", "неподходящом", "пугающого", "пугающями", "протестир",
    "забеспокоитсья",
]
RU_FALSE = {
    "пя": "пять", "па": "пай", "забрал": "забрало",
    "ая": "неэффективный", "ые": "неэффективный",
    "ый": "неэффективный", "ое": "неэффективный",
}
RU_LINKS = {
    "плащом": "плащ", "умер": "умереть", "достиг": "достигнуть",
    "развлечься": "развлечься", "постарайтесь": "постараться",
    "ел": "есть", "ем": "есть", "юн": "юный", "ал": "алый",
}


def parse(path):
    data = open(path, "rb").read()
    if data[:4] != b"NGRM":
        raise SystemExit("bad magic " + path)
    _, _, alpha_len = struct.unpack_from("<BBH", data, 4)
    off = 8 + alpha_len * (1 if path.endswith("en.bin") else 2)
    groups = []
    for _ in range(4):
        count = struct.unpack_from("<I", data, off)[0]
        off += 4
        entries = []
        for _ in range(count):
            llen = data[off]
            off += 1
            lemma = data[off:off + llen].decode()
            off += llen + 3
            form_count = data[off]
            off += 1
            forms = {}
            for _ in range(form_count):
                slot, flen = struct.unpack_from("<BB", data, off)
                off += 2
                forms[slot] = data[off:off + flen].decode()
                off += flen
            entries.append((lemma, forms))
        groups.append(entries)
    return groups


def index_forms(groups):
    found = {}
    lemmas = set()
    for group in groups:
        for lemma, forms in group:
            lemmas.add(lemma)
            for form in forms.values():
                found.setdefault(form, set()).add(lemma)
            found.setdefault(lemma, set()).add(lemma)
    return found, lemmas


def fail(errors, message):
    errors.append(message)


def main():
    errors = []
    en_found, en_lemmas = index_forms(parse(os.path.join(DATA, "en.bin")))
    ru_found, ru_lemmas = index_forms(parse(os.path.join(DATA, "ru.bin")))
    for word in EN_KEEP:
        if word not in en_found:
            fail(errors, "EN missing " + word)
    for word in EN_DROP:
        if word in en_found:
            fail(errors, "EN present " + word)
    for form, lemma in EN_LINKS.items():
        if lemma not in en_found.get(form, ()):
            fail(errors, "EN unlinked " + form + " <- " + lemma)
    for form, lemma in EN_FALSE.items():
        if lemma in en_found.get(form, ()):
            fail(errors, "EN false " + form + " <- " + lemma)
    for word in RU_KEEP:
        if word not in ru_found:
            fail(errors, "RU missing " + word)
    for word in RU_DROP:
        if word in ru_found:
            fail(errors, "RU present " + word)
    for form, lemma in RU_FALSE.items():
        if lemma in ru_found.get(form, ()):
            fail(errors, "RU false " + form + " <- " + lemma)
    for form, lemma in RU_LINKS.items():
        if lemma not in ru_found.get(form, ()):
            fail(errors, "RU unlinked " + form + " <- " + lemma)
    if "постарайтесь" in ru_lemmas:
        fail(errors, "RU lemma постарайтесь")
    if errors:
        print("\n".join(errors))
        return 1
    print("en keep", len(EN_KEEP), "drop", len(EN_DROP) + len(EN_FALSE))
    print("ru keep", len(RU_KEEP), "drop", len(RU_DROP) + len(RU_FALSE))
    print("ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
