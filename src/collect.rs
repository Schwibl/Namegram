use std::collections::{HashMap, HashSet};

use crate::dict::Entry;
use crate::lang::Lang;
use crate::lookup::{Chip, WordGroup};
use crate::normalize::{letter_string, normalize_text};

pub struct CollectCtx<'a> {
    pub remaining: &'a [u8],
    pub mask: u64,
    pub query: &'a str,
    pub offset: usize,
    pub limit: usize,
    pub browse: bool,
    pub lang: Lang,
    pub prefer_slot: u8,
    pub seed: u64,
}

#[derive(Clone, Copy)]
struct Hit<'a> {
    text: &'a str,
    lemma: &'a str,
    rank: u16,
    preferred: bool,
}

pub fn collect(entries: &[Entry], ctx: &CollectCtx<'_>) -> WordGroup {
    let mut best: HashMap<&str, Hit<'_>> = HashMap::new();
    let mut seen: HashSet<&str> = HashSet::new();
    for entry in entries {
        for (slot, form) in &entry.forms {
            if !ctx.browse && !fits(form.mask, &form.counts, ctx.mask, ctx.remaining) {
                continue;
            }
            seen.insert(form.word.as_str());
            if !ctx.query.is_empty()
                && !matches_query(&form.word, &entry.lemma, ctx.query, ctx.lang)
            {
                continue;
            }
            let preferred = *slot == ctx.prefer_slot;
            let hit = Hit {
                text: form.word.as_str(),
                lemma: entry.lemma.as_str(),
                rank: entry.rank,
                preferred,
            };
            match best.get(form.word.as_str()) {
                Some(current) if !better(&hit, current) => {}
                _ => {
                    best.insert(form.word.as_str(), hit);
                }
            }
        }
    }
    let mut matched: Vec<Hit<'_>> = best.into_values().collect();
    matched.sort_by(|a, b| {
        b.text
            .chars()
            .count()
            .cmp(&a.text.chars().count())
            .then(a.rank.cmp(&b.rank))
            .then(a.text.cmp(b.text))
    });
    if ctx.seed != 0 {
        let order = crate::shuffle::shuffle_order(matched.len(), ctx.seed);
        matched = order.into_iter().map(|index| matched[index]).collect();
    }
    let available = seen.len();
    let total = matched.len();
    let items = matched
        .into_iter()
        .skip(ctx.offset)
        .take(ctx.limit)
        .map(|hit| Chip {
            text: hit.text.to_string(),
            lemma: hit.lemma.to_string(),
        })
        .collect::<Vec<_>>();
    let next_offset = ctx.offset.saturating_add(items.len());
    WordGroup {
        items,
        total,
        available,
        unfiltered_total: available,
        offset: ctx.offset,
        limit: ctx.limit,
        next_offset,
        has_more: next_offset < total,
    }
}

fn better(next: &Hit<'_>, current: &Hit<'_>) -> bool {
    next.preferred && !current.preferred || next.rank < current.rank
}

fn fits(mask: u64, counts: &[u8], have_mask: u64, remaining: &[u8]) -> bool {
    if mask & !have_mask != 0 {
        return false;
    }
    counts
        .iter()
        .zip(remaining.iter())
        .all(|(n, left)| n <= left)
}

fn matches_query(word: &str, lemma: &str, query: &str, lang: Lang) -> bool {
    if query.is_empty() {
        return true;
    }
    let folded_word = letter_string(&normalize_text(word, lang).letters);
    let folded_lemma = letter_string(&normalize_text(lemma, lang).letters);
    folded_word.contains(query) || folded_lemma.contains(query)
}

pub fn mask_of(counts: &[u8]) -> u64 {
    let mut mask = 0u64;
    for (index, count) in counts.iter().enumerate() {
        if *count > 0 {
            mask |= 1 << index;
        }
    }
    mask
}

pub fn fold_query(query: &str, lang: Lang) -> String {
    letter_string(&normalize_text(query, lang).letters)
}

pub fn pick_query(specific: &str, fallback: &str, lang: Lang) -> String {
    let folded = fold_query(specific, lang);
    if folded.is_empty() {
        fallback.to_string()
    } else {
        folded
    }
}
