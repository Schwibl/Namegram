import io
import os
import struct
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CACHE = os.path.join(ROOT, ".cache", "dicts")
DATA = os.path.join(ROOT, "data")

SOURCES = {
    "oewn": "https://en-word.net/static/english-wordnet-2026.zip",
    "nouns": "https://raw.githubusercontent.com/Badestrand/russian-dictionary/master/nouns.csv",
    "verbs": "https://raw.githubusercontent.com/Badestrand/russian-dictionary/master/verbs.csv",
    "adjectives": "https://raw.githubusercontent.com/Badestrand/russian-dictionary/master/adjectives.csv",
    "en_freq": "https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/en/en_50k.txt",
    "ru_freq": "https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/ru/ru_50k.txt",
}

EN_ALPHA = "abcdefghijklmnopqrstuvwxyz"
RU_ALPHA = "абвгдежзийклмнопрстуфхцчшщъыьэюя"


def fetch(name, url, dest):
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        return dest
    print("download", name, url)
    urllib.request.urlretrieve(url, dest)
    return dest


def load_freq(path):
    ranks = {}
    with open(path, encoding="utf-8") as handle:
        for index, line in enumerate(handle):
            parts = line.split()
            if parts:
                ranks[parts[0].lower().replace("ё", "е")] = index
    return ranks


def letter_stats(word, alphabet):
    index = {ch: i for i, ch in enumerate(alphabet)}
    counts = [0] * len(alphabet)
    mask = 0
    for ch in word:
        i = index[ch]
        counts[i] += 1
        mask |= 1 << i
    return mask, counts


def pack_dict(lang, alphabet, groups):
    buf = io.BytesIO()
    buf.write(b"NGRM")
    buf.write(struct.pack("<BBH", 3, lang, len(alphabet)))
    buf.write(alphabet.encode("utf-8"))
    for words in groups:
        buf.write(struct.pack("<I", len(words)))
        for item in words:
            lemma, rank, gender, forms = item
            raw = lemma.encode("utf-8")
            buf.write(struct.pack("<B", len(raw)))
            buf.write(raw)
            buf.write(struct.pack("<HB", min(rank, 65535), gender))
            packed = [
                (slot, form)
                for slot, form in sorted(forms.items())
                if form and all(ch in alphabet or ch == "-" for ch in form)
            ]
            buf.write(struct.pack("<B", len(packed)))
            for slot, form in packed:
                form_raw = form.encode("utf-8")
                buf.write(struct.pack("<BB", slot, len(form_raw)))
                buf.write(form_raw)
    return buf.getvalue()


def sort_words(items):
    return sorted(items, key=lambda item: (-len(item[0]), item[1], item[0]))
