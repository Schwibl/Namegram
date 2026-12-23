use std::sync::OnceLock;

use crate::lang::Lang;

const EN_BIN: &[u8] = include_bytes!("../data/en.bin");
const RU_BIN: &[u8] = include_bytes!("../data/ru.bin");

#[derive(Clone, Debug)]
pub struct Form {
    pub word: String,
    pub mask: u64,
    pub counts: Vec<u8>,
}

#[derive(Clone, Debug)]
pub struct Entry {
    pub lemma: String,
    pub rank: u16,
    pub gender: u8,
    pub forms: Vec<(u8, Form)>,
}

#[derive(Clone, Debug)]
pub struct Dictionary {
    pub lang: Lang,
    pub alphabet: Vec<char>,
    pub nouns: Vec<Entry>,
    pub verbs: Vec<Entry>,
    pub adjectives: Vec<Entry>,
    pub prepositions: Vec<Entry>,
}

static EN_DICT: OnceLock<Dictionary> = OnceLock::new();
static RU_DICT: OnceLock<Dictionary> = OnceLock::new();

pub fn dictionary(lang: Lang) -> &'static Dictionary {
    match lang {
        Lang::En => EN_DICT.get_or_init(|| parse_dict(EN_BIN, Lang::En)),
        Lang::Ru => RU_DICT.get_or_init(|| parse_dict(RU_BIN, Lang::Ru)),
    }
}

pub fn dictionary_size(lang: Lang) -> usize {
    let dict = dictionary(lang);
    dict.nouns.len() + dict.verbs.len() + dict.adjectives.len() + dict.prepositions.len()
}

pub fn glossary_counts() -> serde_json::Value {
    serde_json::json!({
        "en": group_counts(Lang::En),
        "ru": group_counts(Lang::Ru),
    })
}

fn group_counts(lang: Lang) -> serde_json::Value {
    let dict = dictionary(lang);
    serde_json::json!({
        "nouns": dict.nouns.len(),
        "verbs": dict.verbs.len(),
        "adjectives": dict.adjectives.len(),
        "prepositions": dict.prepositions.len(),
        "total": dictionary_size(lang),
    })
}

fn parse_dict(bytes: &[u8], expected: Lang) -> Dictionary {
    assert!(bytes.len() > 8 && &bytes[0..4] == b"NGRM");
    let version = bytes[4];
    let lang_id = bytes[5];
    let alpha_len = u16::from_le_bytes([bytes[6], bytes[7]]) as usize;
    assert_eq!(version, 3);
    let lang = if lang_id == 0 { Lang::En } else { Lang::Ru };
    assert_eq!(lang, expected);
    let mut offset = 8;
    let alpha_bytes = alpha_len * lang_char_width(lang);
    let alphabet: Vec<char> = std::str::from_utf8(&bytes[offset..offset + alpha_bytes])
        .expect("alphabet")
        .chars()
        .collect();
    offset += alpha_bytes;
    let nouns = read_group(bytes, &mut offset, lang, alpha_len);
    let verbs = read_group(bytes, &mut offset, lang, alpha_len);
    let adjectives = read_group(bytes, &mut offset, lang, alpha_len);
    let prepositions = read_group(bytes, &mut offset, lang, alpha_len);
    Dictionary {
        lang,
        alphabet,
        nouns,
        verbs,
        adjectives,
        prepositions,
    }
}

fn lang_char_width(lang: Lang) -> usize {
    match lang {
        Lang::En => 1,
        Lang::Ru => 2,
    }
}

fn read_group(bytes: &[u8], offset: &mut usize, lang: Lang, alpha_len: usize) -> Vec<Entry> {
    let count = u32::from_le_bytes(bytes[*offset..*offset + 4].try_into().unwrap()) as usize;
    *offset += 4;
    let mut entries = Vec::with_capacity(count);
    for _ in 0..count {
        let len = bytes[*offset] as usize;
        *offset += 1;
        let lemma = std::str::from_utf8(&bytes[*offset..*offset + len])
            .expect("lemma")
            .to_string();
        *offset += len;
        let rank = u16::from_le_bytes(bytes[*offset..*offset + 2].try_into().unwrap());
        *offset += 2;
        let gender = bytes[*offset];
        *offset += 1;
        let form_count = bytes[*offset] as usize;
        *offset += 1;
        let mut forms = Vec::with_capacity(form_count);
        for _ in 0..form_count {
            let slot = bytes[*offset];
            let flen = bytes[*offset + 1] as usize;
            *offset += 2;
            let word = std::str::from_utf8(&bytes[*offset..*offset + flen])
                .expect("form")
                .to_string();
            *offset += flen;
            forms.push((slot, make_form(lang, alpha_len, word)));
        }
        entries.push(Entry {
            lemma,
            rank,
            gender,
            forms,
        });
    }
    entries
}

fn make_form(lang: Lang, alpha_len: usize, word: String) -> Form {
    let mut counts = vec![0u8; alpha_len];
    let mut mask = 0u64;
    for ch in word.chars() {
        if let Some(index) = lang.index(ch) {
            counts[index] = counts[index].saturating_add(1);
            mask |= 1 << index;
        }
    }
    Form { word, mask, counts }
}

impl Entry {
    pub fn form(&self, slot: u8) -> &Form {
        self.forms
            .iter()
            .find(|(item, _)| *item == slot)
            .map(|(_, form)| form)
            .or_else(|| self.forms.first().map(|(_, form)| form))
            .expect("lemma form")
    }
}
