#!/usr/bin/env python3
import os
import sys

from dict_en import build_en
from dict_io import CACHE, DATA
from dict_ru import build_ru


def main():
    os.makedirs(CACHE, exist_ok=True)
    os.makedirs(DATA, exist_ok=True)
    en_counts, en_size = build_en(CACHE)
    ru_counts, ru_size = build_ru(CACHE)
    print("en nouns verbs adjectives prepositions", en_counts, "bytes", en_size)
    print("ru nouns verbs adjectives prepositions", ru_counts, "bytes", ru_size)
    total_en = sum(en_counts)
    total_ru = sum(ru_counts)
    if not (15000 <= total_en <= 45000 and 10000 <= total_ru <= 50000):
        print("unexpected dictionary sizes", total_en, total_ru, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
