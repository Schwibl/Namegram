use namegram::dict::dictionary;
use namegram::lang::Lang;
use namegram::lookup::{
    GroupQueries, WordsQuery, empty_pages, empty_queries, empty_seeds, find_words,
};
use namegram::validate::validate_text;

#[test]
fn glossaries_include_prepositions() {
    let en = dictionary(Lang::En);
    let ru = dictionary(Lang::Ru);
    assert_eq!(en.prepositions.len(), 61);
    assert_eq!(ru.prepositions.len(), 52);
    assert!(en.prepositions.iter().any(|entry| entry.lemma == "with"));
    assert!(ru.prepositions.iter().any(|entry| entry.lemma == "из-за"));
    assert!(ru.prepositions.iter().any(|entry| entry.lemma == "из-под"));
}

#[test]
fn english_lookup_returns_budget_safe_prepositions() {
    let result = find_words(WordsQuery {
        name: "Ruslan Ershov",
        lang: Lang::En,
        used_text: "",
        query: "",
        queries: empty_queries(),
        offset: 0,
        offsets: empty_pages(),
        limits: empty_pages(),
        pos: "",
        seeds: empty_seeds(),
        limit: 48,
        target: None,
    });
    assert!(result.totals.prepositions > 0);
    assert!(
        result
            .groups
            .prepositions
            .items
            .iter()
            .any(|chip| chip.text == "on" || chip.text == "or" || chip.text == "so")
    );
    for chip in &result.groups.prepositions.items {
        assert!(validate_text("Ruslan Ershov", Lang::En, &chip.text).valid);
    }
}

#[test]
fn hyphenated_preposition_ignores_separator_in_budget() {
    let check = validate_text("изза дома", Lang::Ru, "из-за");
    assert!(check.valid);
    let result = find_words(WordsQuery {
        name: "изза дома",
        lang: Lang::Ru,
        used_text: "",
        query: "",
        queries: GroupQueries {
            nouns: "",
            verbs: "",
            adjectives: "",
            prepositions: "изз",
        },
        offset: 0,
        offsets: empty_pages(),
        limits: empty_pages(),
        pos: "",
        seeds: empty_seeds(),
        limit: 48,
        target: None,
    });
    assert!(
        result
            .groups
            .prepositions
            .items
            .iter()
            .any(|chip| chip.text == "из-за")
    );
}

#[test]
fn per_card_query_filters_only_that_group() {
    let result = find_words(WordsQuery {
        name: "Ruslan Ershov",
        lang: Lang::En,
        used_text: "",
        query: "",
        queries: GroupQueries {
            nouns: "",
            verbs: "",
            adjectives: "",
            prepositions: "on",
        },
        offset: 0,
        offsets: empty_pages(),
        limits: empty_pages(),
        pos: "",
        seeds: empty_seeds(),
        limit: 48,
        target: None,
    });
    assert!(result.groups.prepositions.total <= result.groups.prepositions.available);
    assert!(
        result
            .groups
            .prepositions
            .items
            .iter()
            .all(|chip| chip.text.contains("on") || chip.lemma.contains("on"))
    );
    assert!(result.groups.nouns.available >= result.groups.nouns.total);
}
