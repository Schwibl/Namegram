use serde::Serialize;

use crate::budget::{Budget, LetterTile};
use crate::lang::Lang;
use crate::normalize::has_letters;

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ValidateResult {
    pub valid: bool,
    pub remaining: Vec<LetterTile>,
    pub remaining_letters: u32,
    pub total_letters: u32,
    pub used_letters: u32,
    pub excess: Vec<LetterTile>,
    pub yo_folded: bool,
    pub empty_name: bool,
}

pub fn validate_text(name: &str, lang: Lang, text: &str) -> ValidateResult {
    let mut budget = Budget::from_name(name, lang);
    let empty_name = !has_letters(name, lang);
    let excess = budget.apply_used(text);
    ValidateResult {
        valid: !empty_name && excess.is_empty(),
        remaining: budget.tiles(),
        remaining_letters: budget.remaining_letters(),
        total_letters: budget.total_letters(),
        used_letters: budget.used_letters(),
        excess,
        yo_folded: budget.yo_folded,
        empty_name,
    }
}
