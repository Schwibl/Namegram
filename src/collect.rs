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
    pub valid: bool,
    pub lang: Lang,
}

pub fn collect(entries: &[Entry], slot: u8, ctx: &CollectCtx<'_>) -> WordGroup {
    if !ctx.valid {
        return WordGroup {
            items: Vec::new(),
            total: 0,
            available: 0,
            offset: ctx.offset,
            limit: ctx.limit,
        };
    }
    let mut matched = Vec::new();
    let mut available = 0usize;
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
        available += 1;
        if !matches_query(&form.word, &entry.lemma, ctx.query, ctx.lang) {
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
        available,
        offset: ctx.offset,
        limit: ctx.limit,
    }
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

pub fn make_ctx<'a>(
    remaining: &'a [u8],
    mask: u64,
    query: &'a str,
    offset: usize,
    limit: usize,
    valid: bool,
    lang: Lang,
) -> CollectCtx<'a> {
    CollectCtx {
        remaining,
        mask,
        query,
        offset,
        limit,
        valid,
        lang,
    }
}
