use crate::lang::Lang;
use crate::normalize::normalize_text;
use crate::target::{MorphTarget, SlotTarget};

pub fn heuristic_target(lang: Lang, sentence: &str) -> MorphTarget {
    let words: Vec<String> = sentence
        .split_whitespace()
        .map(|word| {
            normalize_text(word, lang)
                .letters
                .into_iter()
                .collect::<String>()
        })
        .filter(|word| !word.is_empty())
        .collect();
    let last = words.last().map(String::as_str).unwrap_or("");
    match lang {
        Lang::En => en_heuristic(last),
        Lang::Ru => ru_heuristic(last),
    }
}

fn en_heuristic(last: &str) -> MorphTarget {
    let mut target = MorphTarget::default();
    target.noun.number = "sg".into();
    target.verb.tense = "inf".into();
    if matches!(last, "a" | "an" | "one") {
        target.noun.number = "sg".into();
    } else if matches!(last, "many" | "two" | "three" | "several" | "both") {
        target.noun.number = "pl".into();
    } else if last == "to" {
        target.verb.tense = "inf".into();
    } else if matches!(last, "he" | "she" | "it") {
        target.verb.tense = "pres".into();
        target.verb.person = "3".into();
        target.verb.number = "sg".into();
    } else if matches!(last, "is" | "are" | "was" | "were") {
        target.verb.tense = "ing".into();
    }
    target
}

fn ru_heuristic(last: &str) -> MorphTarget {
    let mut target = MorphTarget {
        noun: SlotTarget {
            number: "sg".into(),
            case: "nom".into(),
            gender: "m".into(),
            ..SlotTarget::default()
        },
        verb: SlotTarget {
            tense: "inf".into(),
            ..SlotTarget::default()
        },
        adj: SlotTarget {
            number: "sg".into(),
            case: "nom".into(),
            gender: "m".into(),
            ..SlotTarget::default()
        },
    };
    if last.ends_with("ых") || last.ends_with("их") {
        target.noun.number = "pl".into();
        target.noun.case = "gen".into();
        target.adj.number = "pl".into();
        target.adj.case = "gen".into();
    } else if last.ends_with("ый") || last.ends_with("ий") || last.ends_with("ой") {
        target.noun.gender = "m".into();
        target.adj.gender = "m".into();
    } else if last.ends_with("ая") || last.ends_with("яя") {
        target.noun.gender = "f".into();
        target.adj.gender = "f".into();
    } else if last.ends_with("ое") || last.ends_with("ее") {
        target.noun.gender = "n".into();
        target.adj.gender = "n".into();
    } else if let Some(case) = ru_prep_case(last) {
        target.noun.case = case.into();
        target.adj.case = case.into();
    }
    target
}

fn ru_prep_case(last: &str) -> Option<&'static str> {
    match last {
        "в" | "во" | "на" | "о" | "об" | "обо" | "при" => Some("prep"),
        "к" | "ко" => Some("dat"),
        "с" | "со" | "за" | "перед" | "передо" | "над" | "под" | "подо" | "между" | "меж" => {
            Some("inst")
        }
        "из" | "изо" | "от" | "ото" | "без" | "безо" | "для" | "до" | "у" | "около" | "после"
        | "кроме" | "изза" | "изпод" => Some("gen"),
        "про" | "через" | "сквозь" => Some("acc"),
        _ => None,
    }
}
