use namegram::lang::Lang;
use namegram::lookup::{WordsQuery, empty_pages, empty_queries, empty_seeds, find_words};
use namegram::validate::validate_text;

#[test]
fn english_dictionary_finds_words_for_ruslan_ershov() {
    let _ = find_words(WordsQuery {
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
        limit: 8,
        target: None,
    });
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
    assert!(result.valid);
    assert_eq!(result.total_letters, 12);
    assert!(result.dictionary_size >= 15000);
    assert!(result.totals.nouns + result.totals.verbs + result.totals.adjectives > 0);
    assert!(result.elapsed_us < 5_000);
    let leftover = find_words(WordsQuery {
        name: "Ruslan Ershov",
        lang: Lang::En,
        used_text: "overhaul",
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
    assert!(
        !leftover
            .groups
            .nouns
            .items
            .iter()
            .any(|chip| chip.text == "ss" || chip.text == "rn")
    );
    for chip in result
        .groups
        .nouns
        .items
        .iter()
        .chain(result.groups.verbs.items.iter())
        .chain(result.groups.adjectives.items.iter())
    {
        assert!(validate_text("Ruslan Ershov", Lang::En, &chip.text).valid);
    }
}

#[test]
fn russian_dictionary_finds_words_for_ruslan_ershov() {
    let result = find_words(WordsQuery {
        name: "Руслан Ершов",
        lang: Lang::Ru,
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
    assert!(result.valid);
    assert_eq!(result.total_letters, 11);
    assert!(result.dictionary_size >= 10000);
    assert!(result.totals.nouns + result.totals.verbs + result.totals.adjectives > 0);
}

#[test]
fn used_text_consumes_letters_and_refilters() {
    let open = find_words(WordsQuery {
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
    let first = open.groups.nouns.items.first().cloned().expect("noun chip");
    let after = find_words(WordsQuery {
        name: "Ruslan Ershov",
        lang: Lang::En,
        used_text: &first.text,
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
    assert!(after.used_letters > 0);
    assert!(after.remaining_letters < open.remaining_letters);
}

#[test]
fn overused_letters_are_invalid() {
    let check = validate_text("Ada", Lang::En, "aaa");
    assert!(!check.valid);
    assert!(!check.excess.is_empty());
}

#[test]
fn yo_in_name_matches_ye_words() {
    let check = validate_text("Ёрш", Lang::Ru, "ерш");
    assert!(check.valid);
    assert!(check.yo_folded);
}
