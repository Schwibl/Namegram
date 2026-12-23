use serde::{Deserialize, Serialize};

use crate::budget::Budget;
use crate::lang::Lang;
use crate::normalize::{has_letters, normalize_text};

const MAX_CANDIDATES: usize = 24;
const MAX_WORD_CHARS: usize = 32;

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MorphRequest {
    pub lang: String,
    pub sentence: String,
    pub word: String,
    pub remaining: Vec<RemainIn>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct RemainIn {
    pub letter: String,
    pub left: u8,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MorphResult {
    pub configured: bool,
    pub suggestions: Vec<String>,
    pub dropped: usize,
    pub model: String,
}

pub fn remaining_map(budget: &Budget) -> Vec<(char, u8)> {
    budget
        .order
        .iter()
        .filter_map(|ch| {
            let index = budget.lang.index(*ch)?;
            Some((*ch, budget.totals[index].saturating_sub(budget.used[index])))
        })
        .collect()
}

pub fn budget_from_remaining(lang: Lang, remaining: &[RemainIn]) -> Budget {
    let fake_name: String = remaining
        .iter()
        .flat_map(|item| {
            let ch = item.letter.chars().next().unwrap_or(' ');
            std::iter::repeat_n(ch, item.left as usize)
        })
        .collect();
    Budget::from_name(&fake_name, lang)
}

pub fn filter_candidates(
    lang: Lang,
    remaining: &[RemainIn],
    candidates: &[String],
) -> (Vec<String>, usize) {
    let budget = budget_from_remaining(lang, remaining);
    let mut kept = Vec::new();
    let mut dropped = 0usize;
    for candidate in candidates.iter().take(MAX_CANDIDATES * 2) {
        let trimmed = candidate.trim();
        if trimmed.is_empty() || trimmed.chars().count() > MAX_WORD_CHARS {
            dropped += 1;
            continue;
        }
        if !has_letters(trimmed, lang) {
            dropped += 1;
            continue;
        }
        let letters = normalize_text(trimmed, lang).letters;
        if letters.iter().any(|ch| lang.index(*ch).is_none()) {
            dropped += 1;
            continue;
        }
        if budget.fits(trimmed) {
            let word: String = letters.into_iter().collect();
            if !kept.iter().any(|item| item == &word) {
                kept.push(word);
            }
        } else {
            dropped += 1;
        }
        if kept.len() >= MAX_CANDIDATES {
            break;
        }
    }
    (kept, dropped)
}

pub fn morph_configured() -> bool {
    std::env::var("GEMINI_API_KEY")
        .map(|value| !value.trim().is_empty())
        .unwrap_or(false)
}

pub fn morph_model() -> String {
    std::env::var("GEMINI_MODEL")
        .ok()
        .map(|value| value.trim().to_string())
        .filter(|value| !value.is_empty())
        .unwrap_or_else(|| "gemini-3.5-flash-lite".to_string())
}
