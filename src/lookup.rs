use serde::Serialize;

use crate::budget::Budget;
use crate::dict::{Entry, dictionary, dictionary_size};
use crate::lang::Lang;
use crate::normalize::normalize_text;

const DEFAULT_LIMIT: usize = 48;
const MAX_LIMIT: usize = 80;

#[derive(Clone, Debug, Serialize)]
pub struct WordGroup {
    pub items: Vec<String>,
    pub total: usize,
    pub offset: usize,
    pub limit: usize,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WordsResult {
    pub remaining: Vec<crate::budget::LetterTile>,
    pub remaining_letters: u32,
    pub total_letters: u32,
    pub used_letters: u32,
    pub groups: Groups,
    pub totals: Totals,
    pub elapsed_us: u128,
    pub dictionary_size: usize,
    pub yo_folded: bool,
    pub valid: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct Groups {
    pub nouns: WordGroup,
    pub verbs: WordGroup,
    pub adjectives: WordGroup,
}

#[derive(Clone, Debug, Serialize)]
pub struct Totals {
    pub nouns: usize,
    pub verbs: usize,
    pub adjectives: usize,
}

pub struct WordsQuery<'a> {
    pub name: &'a str,
    pub lang: Lang,
    pub used_text: &'a str,
    pub query: &'a str,
    pub offset: usize,
    pub limit: usize,
}

pub fn find_words(input: WordsQuery<'_>) -> WordsResult {
    let started = std::time::Instant::now();
    let mut budget = Budget::from_name(input.name, input.lang);
    let excess = budget.apply_used(input.used_text);
    let valid = excess.is_empty() && budget.total_letters() > 0;
    let remaining = budget.remaining_counts();
    let mask = mask_of(&remaining);
    let dict = dictionary(input.lang);
    let query = normalize_text(input.query, input.lang);
    let query_text: String = query.letters.iter().collect();
    let limit = input.limit.clamp(1, MAX_LIMIT);
    let offset = input.offset;
    let nouns = collect(
        &dict.nouns,
        &remaining,
        mask,
        &query_text,
        offset,
        limit,
        valid,
    );
    let verbs = collect(
        &dict.verbs,
        &remaining,
        mask,
        &query_text,
        offset,
        limit,
        valid,
    );
    let adjectives = collect(
        &dict.adjectives,
        &remaining,
        mask,
        &query_text,
        offset,
        limit,
        valid,
    );
    WordsResult {
        remaining: budget.tiles(),
        remaining_letters: budget.remaining_letters(),
        total_letters: budget.total_letters(),
        used_letters: budget.used_letters(),
        totals: Totals {
            nouns: nouns.total,
            verbs: verbs.total,
            adjectives: adjectives.total,
        },
        groups: Groups {
            nouns,
            verbs,
            adjectives,
        },
        elapsed_us: started.elapsed().as_micros(),
        dictionary_size: dictionary_size(input.lang),
        yo_folded: budget.yo_folded,
        valid,
    }
}

pub fn default_limit() -> usize {
    DEFAULT_LIMIT
}

fn collect(
    entries: &[Entry],
    remaining: &[u8],
    mask: u64,
    query: &str,
    offset: usize,
    limit: usize,
    valid: bool,
) -> WordGroup {
    if !valid {
        return WordGroup {
            items: Vec::new(),
            total: 0,
            offset,
            limit,
        };
    }
    let mut matched = Vec::new();
    for entry in entries {
        if entry.mask & !mask != 0 {
            continue;
        }
        if !fits_counts(&entry.counts, remaining) {
            continue;
        }
        if !query.is_empty() && !entry.word.contains(query) {
            continue;
        }
        matched.push(entry.word.clone());
    }
    let total = matched.len();
    let items = matched.into_iter().skip(offset).take(limit).collect();
    WordGroup {
        items,
        total,
        offset,
        limit,
    }
}

fn fits_counts(need: &[u8], remaining: &[u8]) -> bool {
    need.iter().zip(remaining.iter()).all(|(n, left)| n <= left)
}

fn mask_of(counts: &[u8]) -> u64 {
    let mut mask = 0u64;
    for (index, count) in counts.iter().enumerate() {
        if *count > 0 {
            mask |= 1 << index;
        }
    }
    mask
}
