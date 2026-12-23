use crate::collect::{CollectCtx, collect};
use crate::dict::Entry;
use crate::lang::Lang;
use crate::lookup::WordGroup;

pub struct PageReq<'a> {
    pub entries: &'a [Entry],
    pub slot: u8,
    pub query: String,
    pub offset: usize,
    pub limit: usize,
    pub pos: &'a str,
    pub want: &'a str,
    pub remaining: &'a [u8],
    pub mask: u64,
    pub browse: bool,
    pub valid: bool,
    pub lang: Lang,
    pub seed: u64,
}

pub fn page(req: PageReq<'_>) -> WordGroup {
    if !req.valid {
        return empty_group(req.offset, req.limit);
    }
    let mut group = collect(
        req.entries,
        &CollectCtx {
            remaining: req.remaining,
            mask: req.mask,
            query: &req.query,
            offset: req.offset,
            limit: req.limit,
            browse: req.browse,
            lang: req.lang,
            prefer_slot: req.slot,
            seed: req.seed,
        },
    );
    if !req.pos.is_empty() && req.pos != req.want {
        group.items.clear();
        group.has_more = false;
        group.next_offset = group.offset;
    }
    group
}

pub fn empty_group(offset: usize, limit: usize) -> WordGroup {
    WordGroup {
        items: Vec::new(),
        total: 0,
        available: 0,
        unfiltered_total: 0,
        offset,
        limit,
        next_offset: offset,
        has_more: false,
    }
}

pub fn page_offset(specific: usize, fallback: usize) -> usize {
    if specific > 0 { specific } else { fallback }
}

pub fn page_limit(specific: usize, fallback: usize, max_limit: usize) -> usize {
    let raw = if specific > 0 { specific } else { fallback };
    raw.clamp(1, max_limit)
}

pub fn empty_queries() -> crate::lookup::GroupQueries<'static> {
    crate::lookup::GroupQueries {
        nouns: "",
        verbs: "",
        adjectives: "",
        prepositions: "",
    }
}

pub fn empty_pages() -> crate::lookup::GroupPages {
    crate::lookup::GroupPages {
        nouns: 0,
        verbs: 0,
        adjectives: 0,
        prepositions: 0,
    }
}

pub fn empty_seeds() -> crate::lookup::GroupSeeds {
    crate::lookup::GroupSeeds {
        nouns: 0,
        verbs: 0,
        adjectives: 0,
        prepositions: 0,
    }
}
