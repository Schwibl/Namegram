use crate::lang::Lang;

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Normalized {
    pub letters: Vec<char>,
    pub yo_folded: bool,
}

pub fn normalize_text(input: &str, lang: Lang) -> Normalized {
    let mut letters = Vec::new();
    let mut yo_folded = false;
    for ch in input.chars() {
        if lang == Lang::Ru && (ch == 'ё' || ch == 'Ё') {
            yo_folded = true;
        }
        if let Some(folded) = lang.fold(ch) {
            letters.push(folded);
        }
    }
    Normalized { letters, yo_folded }
}

pub fn letter_string(letters: &[char]) -> String {
    letters.iter().collect()
}

pub fn has_letters(input: &str, lang: Lang) -> bool {
    input.chars().any(|ch| lang.fold(ch).is_some())
}
