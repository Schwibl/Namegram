use serde::Serialize;

use crate::budget::Budget;
use crate::dict::{Entry, dictionary, dictionary_size};
use crate::heuristic::heuristic_target;
use crate::lang::Lang;
use crate::normalize::normalize_text;
use crate::target::MorphTarget;

const DEFAULT_LIMIT: usize = 48;
const MAX_LIMIT: usize = 80;

#[derive(Clone, Debug, Serialize)]
pub struct Chip {
    pub text: String,
    pub lemma: String,
}

#[derive(Clone, Debug, Serialize)]
pub struct WordGroup {
    pub items: Vec<Chip>,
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
    pub target: MorphTarget,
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
    pub target: Option<MorphTarget>,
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
    let target = input
        .target
        .unwrap_or_else(|| heuristic_target(input.lang, input.used_text));
    let ru = input.lang == Lang::Ru;
    let ctx = CollectCtx {
        remaining: &remaining,
        mask,
        query: &query_text,
        offset: input.offset,
        limit,
        valid,
    };
    let nouns = collect(&dict.nouns, target.noun_slot(ru), &ctx);
    let verbs = collect(&dict.verbs, target.verb_slot(ru), &ctx);
    let adjectives = collect(&dict.adjectives, target.adj_slot(ru), &ctx);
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
        target,
    }
}

pub fn default_limit() -> usize {
    DEFAULT_LIMIT
}

struct CollectCtx<'a> {
    remaining: &'a [u8],
    mask: u64,
    query: &'a str,
    offset: usize,
    limit: usize,
    valid: bool,
}

fn collect(entries: &[Entry], slot: u8, ctx: &CollectCtx<'_>) -> WordGroup {
    if !ctx.valid {
        return WordGroup {
            items: Vec::new(),
            total: 0,
            offset: ctx.offset,
            limit: ctx.limit,
        };
    }
    let mut matched = Vec::new();
    for entry in entries {
        let form = entry.form(slot);
        if form.mask & !ctx.mask != 0 {
            continue;
        }
        if !form
            .counts
            .iter()
            .zip(ctx.remaining.iter())
            .all(|(n, left)| n <= left)
        {
            continue;
        }
        if !ctx.query.is_empty()
            && !form.word.contains(ctx.query)
            && !entry.lemma.contains(ctx.query)
        {
            continue;
        }
        matched.push(Chip {
            text: form.word.clone(),
            lemma: entry.lemma.clone(),
        });
    }
    let total = matched.len();
    let items = matched
        .into_iter()
        .skip(ctx.offset)
        .take(ctx.limit)
        .collect();
    WordGroup {
        items,
        total,
        offset: ctx.offset,
        limit: ctx.limit,
    }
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
