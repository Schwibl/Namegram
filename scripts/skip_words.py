EN_SKIP = {
    "asshole",
    "bastard",
    "bitch",
    "bollocks",
    "cock",
    "crap",
    "cunt",
    "damn",
    "dick",
    "fuck",
    "fucker",
    "fucking",
    "piss",
    "pussy",
    "shit",
    "slut",
    "whore",
}

RU_SKIP = {
    "бля",
    "блять",
    "сука",
    "хуй",
    "пизда",
    "ебать",
    "мудак",
    "девка",
    "па",
    "пя",
    "кинжный",
    "графтк",
}


EN_SHORT = {
    "am",
    "an",
    "as",
    "at",
    "be",
    "by",
    "do",
    "go",
    "he",
    "hi",
    "if",
    "in",
    "is",
    "it",
    "me",
    "my",
    "no",
    "of",
    "ok",
    "on",
    "or",
    "so",
    "to",
    "up",
    "us",
    "we",
}


def skip_en(word):
    if word in EN_SKIP:
        return True
    return len(word) == 2 and word not in EN_SHORT


def skip_ru(word):
    return word in RU_SKIP
