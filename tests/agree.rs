use namegram::heuristic::heuristic_target;
use namegram::lang::Lang;
use namegram::lookup::{WordsQuery, empty_pages, empty_queries, empty_seeds, find_words};
use namegram::target::MorphTarget;

#[test]
fn russian_dobryh_asks_for_plural_genitive_nouns() {
    let target = heuristic_target(Lang::Ru, "добрых");
    assert_eq!(target.noun.number, "pl");
    assert_eq!(target.noun.case, "gen");
}

#[test]
fn russian_dobryi_keeps_masculine_nominative() {
    let target = heuristic_target(Lang::Ru, "добрый");
    assert_eq!(target.noun.gender, "m");
    assert_eq!(target.noun.case, "nom");
}

#[test]
fn inflected_chip_respects_letter_budget() {
    let mut target = MorphTarget::default();
    target.noun.number = "pl".into();
    target.noun.case = "gen".into();
    let result = find_words(WordsQuery {
        name: "Руслан Ершов человек люди",
        lang: Lang::Ru,
        used_text: "добрых",
        query: "люд",
        queries: empty_queries(),
        offset: 0,
        offsets: empty_pages(),
        limits: empty_pages(),
        pos: "",
        seeds: empty_seeds(),
        limit: 48,
        target: Some(target),
    });
    for chip in &result.groups.nouns.items {
        assert!(
            namegram::validate::validate_text("Руслан Ершов человек люди", Lang::Ru, &chip.text)
                .valid
        );
    }
}

#[test]
fn english_many_prefers_plural_slot() {
    let target = heuristic_target(Lang::En, "many");
    assert_eq!(target.noun.number, "pl");
}
