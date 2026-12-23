use namegram::budget::Budget;
use namegram::lang::Lang;
use namegram::normalize::normalize_text;

#[test]
fn folds_case_and_ignores_punctuation() {
    let got = normalize_text("Ruslan Ershov!", Lang::En);
    assert_eq!(got.letters.iter().collect::<String>(), "ruslanershov");
    assert!(!got.yo_folded);
}

#[test]
fn folds_russian_yo_to_ye() {
    let got = normalize_text("Ёжик-ёлка", Lang::Ru);
    assert_eq!(got.letters.iter().collect::<String>(), "ежикелка");
    assert!(got.yo_folded);
}

#[test]
fn empty_and_punctuation_names_have_no_letters() {
    assert!(normalize_text("... ---", Lang::En).letters.is_empty());
    assert!(normalize_text("!!!", Lang::Ru).letters.is_empty());
}

#[test]
fn ruslan_ershov_multiset_counts() {
    let budget = Budget::from_name("Ruslan Ershov", Lang::En);
    let tiles = budget.tiles();
    let r = tiles.iter().find(|tile| tile.letter == "r").unwrap();
    let s = tiles.iter().find(|tile| tile.letter == "s").unwrap();
    assert_eq!(r.total, 2);
    assert_eq!(s.total, 2);
    assert_eq!(budget.total_letters(), 12);
}

#[test]
fn russian_name_duplicate_letters() {
    let budget = Budget::from_name("Руслан Ершов", Lang::Ru);
    let tiles = budget.tiles();
    let r = tiles.iter().find(|tile| tile.letter == "р").unwrap();
    assert_eq!(r.total, 2);
    assert_eq!(budget.total_letters(), 11);
}

#[test]
fn unicode_dashes_are_separators() {
    let mut budget = Budget::from_name("Ada", Lang::En);
    let excess = budget.apply_used("Ada\u{2014}\u{2013}");
    assert!(excess.is_empty());
    assert_eq!(budget.remaining_letters(), 0);
}

#[test]
fn unicode_safety_rejects_foreign_letters() {
    let mut budget = Budget::from_name("Ada", Lang::En);
    let excess = budget.apply_used("да");
    assert!(!excess.is_empty());
}
