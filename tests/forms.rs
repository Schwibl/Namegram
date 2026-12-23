use namegram::lang::Lang;
use namegram::lookup::{
    GroupPages, WordsQuery, empty_pages, empty_queries, empty_seeds, find_words,
};
use namegram::validate::validate_text;

fn query<'a>(name: &'a str, lang: Lang, limit: usize) -> WordsQuery<'a> {
    WordsQuery {
        name,
        lang,
        used_text: "",
        query: "",
        queries: empty_queries(),
        offset: 0,
        offsets: empty_pages(),
        limits: empty_pages(),
        pos: "",
        seeds: empty_seeds(),
        limit,
        target: None,
    }
}

#[test]
fn russian_ruslan_returns_inflected_verbs_and_adjectives() {
    let result = find_words(query("Руслан Ершов", Lang::Ru, 120));
    assert!(result.totals.nouns > 0);
    assert!(result.totals.verbs > 0);
    assert!(result.totals.adjectives > 0);
    assert!(result.totals.prepositions > 0);
    for chip in result
        .groups
        .verbs
        .items
        .iter()
        .chain(result.groups.adjectives.items.iter())
    {
        assert!(validate_text("Руслан Ершов", Lang::Ru, &chip.text).valid);
    }
}

#[test]
fn english_ruslan_returns_all_four_categories() {
    let result = find_words(query("Ruslan Ershov", Lang::En, 120));
    assert!(result.totals.nouns > 80);
    assert!(result.totals.verbs > 0);
    assert!(result.totals.adjectives > 0);
    assert!(result.totals.prepositions > 0);
}

#[test]
fn empty_name_browses_full_glossary() {
    let en = find_words(query("", Lang::En, 120));
    let ru = find_words(query("   ", Lang::Ru, 120));
    assert!(en.browse);
    assert!(en.groups.nouns.total > 10000);
    assert!(en.groups.nouns.items.len() == 120);
    assert!(en.groups.nouns.has_more);
    assert!(ru.groups.nouns.total > 7000);
    assert!(ru.groups.verbs.total > 0);
    assert!(ru.groups.adjectives.total > 0);
}

#[test]
fn categories_paginate_independently_past_one_page() {
    let first = find_words(query("Ruslan Ershov", Lang::En, 80));
    assert!(first.groups.nouns.total > 80);
    assert_eq!(first.groups.nouns.items.len(), 80);
    assert!(first.groups.nouns.has_more);
    let mut next = query("Ruslan Ershov", Lang::En, 120);
    next.pos = "noun";
    next.offsets = GroupPages {
        nouns: first.groups.nouns.next_offset,
        verbs: 0,
        adjectives: 0,
        prepositions: 0,
    };
    let page = find_words(next);
    assert!(!page.groups.nouns.items.is_empty());
    assert!(page.groups.verbs.items.is_empty());
    let first_words: Vec<_> = first
        .groups
        .nouns
        .items
        .iter()
        .map(|chip| chip.text.clone())
        .collect();
    assert!(
        page.groups
            .nouns
            .items
            .iter()
            .all(|chip| !first_words.contains(&chip.text))
    );
}
