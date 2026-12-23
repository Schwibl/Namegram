use crate::budget::Budget;
use crate::collect::{fold_query, mask_of, pick_query};
use crate::dict::{dictionary, dictionary_size};
use crate::heuristic::heuristic_target;
use crate::lang::Lang;
use crate::page::{PageReq, page, page_limit, page_offset};
use crate::target::MorphTarget;
use serde::Serialize;
const DEFAULT_LIMIT: usize = 120;
const MAX_LIMIT: usize = 200;
#[derive(Clone, Debug, Serialize)]
pub struct Chip {
    pub text: String,
    pub lemma: String,
}
#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WordGroup {
    pub items: Vec<Chip>,
    pub total: usize,
    pub available: usize,
    pub unfiltered_total: usize,
    pub offset: usize,
    pub limit: usize,
    pub next_offset: usize,
    pub has_more: bool,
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
    pub browse: bool,
    pub target: MorphTarget,
}
#[derive(Clone, Debug, Serialize)]
pub struct Groups {
    pub nouns: WordGroup,
    pub verbs: WordGroup,
    pub adjectives: WordGroup,
    pub prepositions: WordGroup,
}
#[derive(Clone, Debug, Serialize)]
pub struct Totals {
    pub nouns: usize,
    pub verbs: usize,
    pub adjectives: usize,
    pub prepositions: usize,
}
pub struct GroupQueries<'a> {
    pub nouns: &'a str,
    pub verbs: &'a str,
    pub adjectives: &'a str,
    pub prepositions: &'a str,
}
pub struct GroupPages {
    pub nouns: usize,
    pub verbs: usize,
    pub adjectives: usize,
    pub prepositions: usize,
}
pub struct GroupSeeds {
    pub nouns: u64,
    pub verbs: u64,
    pub adjectives: u64,
    pub prepositions: u64,
}
pub struct WordsQuery<'a> {
    pub name: &'a str,
    pub lang: Lang,
    pub used_text: &'a str,
    pub query: &'a str,
    pub queries: GroupQueries<'a>,
    pub offset: usize,
    pub limit: usize,
    pub offsets: GroupPages,
    pub limits: GroupPages,
    pub pos: &'a str,
    pub seeds: GroupSeeds,
    pub target: Option<MorphTarget>,
}
pub fn find_words(input: WordsQuery<'_>) -> WordsResult {
    let started = std::time::Instant::now();
    let browse = input.name.trim().is_empty();
    let mut budget = Budget::from_name(input.name, input.lang);
    let excess = budget.apply_used(input.used_text);
    let valid = browse || (excess.is_empty() && budget.total_letters() > 0);
    let remaining = budget.remaining_counts();
    let mask = mask_of(&remaining);
    let dict = dictionary(input.lang);
    let target = input
        .target
        .unwrap_or_else(|| heuristic_target(input.lang, input.used_text));
    let ru = input.lang == Lang::Ru;
    let fallback = fold_query(input.query, input.lang);
    let nouns = page(PageReq {
        entries: &dict.nouns,
        slot: target.noun_slot(ru),
        query: pick_query(input.queries.nouns, &fallback, input.lang),
        offset: page_offset(input.offsets.nouns, input.offset),
        limit: page_limit(input.limits.nouns, input.limit, MAX_LIMIT),
        pos: input.pos,
        want: "noun",
        remaining: &remaining,
        mask,
        browse,
        valid,
        lang: input.lang,
        seed: input.seeds.nouns,
    });
    let verbs = page(PageReq {
        entries: &dict.verbs,
        slot: target.verb_slot(ru),
        query: pick_query(input.queries.verbs, &fallback, input.lang),
        offset: page_offset(input.offsets.verbs, input.offset),
        limit: page_limit(input.limits.verbs, input.limit, MAX_LIMIT),
        pos: input.pos,
        want: "verb",
        remaining: &remaining,
        mask,
        browse,
        valid,
        lang: input.lang,
        seed: input.seeds.verbs,
    });
    let adjectives = page(PageReq {
        entries: &dict.adjectives,
        slot: target.adj_slot(ru),
        query: pick_query(input.queries.adjectives, &fallback, input.lang),
        offset: page_offset(input.offsets.adjectives, input.offset),
        limit: page_limit(input.limits.adjectives, input.limit, MAX_LIMIT),
        pos: input.pos,
        want: "adj",
        remaining: &remaining,
        mask,
        browse,
        valid,
        lang: input.lang,
        seed: input.seeds.adjectives,
    });
    let prepositions = page(PageReq {
        entries: &dict.prepositions,
        slot: 0,
        query: pick_query(input.queries.prepositions, &fallback, input.lang),
        offset: page_offset(input.offsets.prepositions, input.offset),
        limit: page_limit(input.limits.prepositions, input.limit, MAX_LIMIT),
        pos: input.pos,
        want: "prep",
        remaining: &remaining,
        mask,
        browse,
        valid,
        lang: input.lang,
        seed: input.seeds.prepositions,
    });
    WordsResult {
        remaining: budget.tiles(),
        remaining_letters: budget.remaining_letters(),
        total_letters: budget.total_letters(),
        used_letters: budget.used_letters(),
        totals: Totals {
            nouns: nouns.total,
            verbs: verbs.total,
            adjectives: adjectives.total,
            prepositions: prepositions.total,
        },
        groups: Groups {
            nouns,
            verbs,
            adjectives,
            prepositions,
        },
        elapsed_us: started.elapsed().as_micros(),
        dictionary_size: dictionary_size(input.lang),
        yo_folded: budget.yo_folded,
        valid,
        browse,
        target,
    }
}
pub fn default_limit() -> usize {
    DEFAULT_LIMIT
}
pub use crate::page::{empty_pages, empty_queries, empty_seeds};
