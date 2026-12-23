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
}


def skip_en(word):
    return word in EN_SKIP


def skip_ru(word):
    return word in RU_SKIP
