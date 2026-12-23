use namegram::lang::Lang;
use namegram::morph::{RemainIn, filter_candidates};

fn remain(pairs: &[(&str, u8)]) -> Vec<RemainIn> {
    pairs
        .iter()
        .map(|(letter, left)| RemainIn {
            letter: (*letter).to_string(),
            left: *left,
        })
        .collect()
}

#[test]
fn drops_llm_suggestions_that_exceed_budget() {
    let remaining = remain(&[("c", 1), ("a", 1), ("t", 1), ("s", 1)]);
    let raw = vec![
        "cats".to_string(),
        "cat".to_string(),
        "catsuit".to_string(),
        "dog".to_string(),
        "catalog".to_string(),
    ];
    let (kept, dropped) = filter_candidates(Lang::En, &remaining, &raw);
    assert!(kept.contains(&"cats".to_string()));
    assert!(kept.contains(&"cat".to_string()));
    assert!(!kept.iter().any(|word| word == "catsuit"));
    assert!(!kept.iter().any(|word| word == "dog"));
    assert!(!kept.iter().any(|word| word == "catalog"));
    assert!(dropped >= 3);
}

#[test]
fn russian_morph_filter_respects_yo_fold() {
    let remaining = remain(&[("е", 2), ("л", 1), ("к", 1), ("а", 1)]);
    let raw = vec!["ёлка".to_string(), "елка".to_string(), "ёжик".to_string()];
    let (kept, dropped) = filter_candidates(Lang::Ru, &remaining, &raw);
    assert!(kept.iter().any(|word| word == "елка"));
    assert!(!kept.iter().any(|word| word == "ежик"));
    assert!(dropped >= 1);
}

#[test]
fn duplicate_letters_need_two_tiles() {
    let remaining = remain(&[("s", 1), ("e", 1)]);
    let raw = vec!["see".to_string(), "se".to_string()];
    let (kept, _) = filter_candidates(Lang::En, &remaining, &raw);
    assert_eq!(kept, vec!["se".to_string()]);
}
