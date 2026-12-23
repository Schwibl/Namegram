use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, Default, Serialize, Deserialize, PartialEq, Eq)]
pub struct MorphTarget {
    #[serde(default)]
    pub noun: SlotTarget,
    #[serde(default)]
    pub verb: SlotTarget,
    #[serde(default)]
    pub adj: SlotTarget,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize, PartialEq, Eq)]
pub struct SlotTarget {
    #[serde(default)]
    pub number: String,
    #[serde(default)]
    pub case: String,
    #[serde(default)]
    pub gender: String,
    #[serde(default)]
    pub tense: String,
    #[serde(default)]
    pub person: String,
}

impl MorphTarget {
    pub fn noun_slot(&self, lang_ru: bool) -> u8 {
        if !lang_ru {
            return if self.noun.number == "pl" { 1 } else { 0 };
        }
        ru_noun_slot(&self.noun.number, &self.noun.case)
    }

    pub fn verb_slot(&self, lang_ru: bool) -> u8 {
        if !lang_ru {
            return match self.verb.tense.as_str() {
                "past" => 1,
                "ing" | "gerund" => 2,
                "pres" if self.verb.person == "3" && self.verb.number != "pl" => 3,
                _ => 0,
            };
        }
        ru_verb_slot(self)
    }

    pub fn adj_slot(&self, lang_ru: bool) -> u8 {
        if !lang_ru {
            return match self.adj.tense.as_str() {
                "comparative" => 1,
                "superlative" => 2,
                _ => 0,
            };
        }
        ru_adj_slot(self)
    }
}

fn ru_noun_slot(number: &str, case: &str) -> u8 {
    let base = if number == "pl" { 6 } else { 0 };
    base + case_offset(case)
}

fn ru_adj_slot(target: &MorphTarget) -> u8 {
    if target.adj.tense == "comparative" {
        return 24;
    }
    if target.adj.number == "pl" {
        return 18 + case_offset(&target.adj.case);
    }
    let gender_base = match target.adj.gender.as_str() {
        "f" => 6,
        "n" => 12,
        _ => 0,
    };
    gender_base + case_offset(&target.adj.case)
}

fn ru_verb_slot(target: &MorphTarget) -> u8 {
    match target.verb.tense.as_str() {
        "past" => match target.verb.gender.as_str() {
            "f" => 2,
            "n" => 3,
            _ if target.verb.number == "pl" => 4,
            _ => 1,
        },
        "imp" => {
            if target.verb.number == "pl" {
                12
            } else {
                11
            }
        }
        "pres" | "fut" => {
            let person = target.verb.person.as_str();
            let plural = target.verb.number == "pl";
            match (plural, person) {
                (false, "2") => 6,
                (false, "3") => 7,
                (true, "1") => 8,
                (true, "2") => 9,
                (true, "3") => 10,
                _ => 5,
            }
        }
        _ => 0,
    }
}

fn case_offset(case: &str) -> u8 {
    match case {
        "gen" => 1,
        "dat" => 2,
        "acc" => 3,
        "inst" => 4,
        "prep" => 5,
        _ => 0,
    }
}
