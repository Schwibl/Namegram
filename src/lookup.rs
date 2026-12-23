use serde::Serialize;

use crate::budget::Budget;
use crate::collect::{collect, fold_query, make_ctx, mask_of, pick_query};
use crate::dict::{dictionary, dictionary_size};
use crate::heuristic::heuristic_target;
use crate::lang::Lang;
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
    pub available: usize,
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

pub struct WordsQuery<'a> {
    pub name: &'a str,
    pub lang: Lang,
    pub used_text: &'a str,
    pub query: &'a str,
    pub queries: GroupQueries<'a>,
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
    let limit = input.limit.clamp(1, MAX_LIMIT);
    let target = input
        .target
        .unwrap_or_else(|| heuristic_target(input.lang, input.used_text));
    let ru = input.lang == Lang::Ru;
    let fallback = fold_query(input.query, input.lang);
    let nouns_q = pick_query(input.queries.nouns, &fallback, input.lang);
    let verbs_q = pick_query(input.queries.verbs, &fallback, input.lang);
    let adj_q = pick_query(input.queries.adjectives, &fallback, input.lang);
    let prep_q = pick_query(input.queries.prepositions, &fallback, input.lang);
    let nouns = collect(
        &dict.nouns,
        target.noun_slot(ru),
        &make_ctx(
            &remaining,
            mask,
            &nouns_q,
            input.offset,
            limit,
            valid,
            input.lang,
        ),
    );
    let verbs = collect(
        &dict.verbs,
        target.verb_slot(ru),
        &make_ctx(
            &remaining,
            mask,
            &verbs_q,
            input.offset,
            limit,
            valid,
            input.lang,
        ),
    );
    let adjectives = collect(
        &dict.adjectives,
        target.adj_slot(ru),
        &make_ctx(
            &remaining,
            mask,
            &adj_q,
            input.offset,
            limit,
            valid,
            input.lang,
        ),
    );
    let prepositions = collect(
        &dict.prepositions,
        0,
        &make_ctx(
            &remaining,
            mask,
            &prep_q,
            input.offset,
            limit,
            valid,
            input.lang,
        ),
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
        target,
    }
}

pub fn default_limit() -> usize {
    DEFAULT_LIMIT
}

pub fn empty_queries() -> GroupQueries<'static> {
    GroupQueries {
        nouns: "",
        verbs: "",
        adjectives: "",
        prepositions: "",
    }
}
