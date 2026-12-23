use namegram::gemini::{morph_request_body, morph_response_schema, parse_morph_json};
use namegram::lang::Lang;
use namegram::morph::{RemainIn, filter_candidates};

const SAMPLE: &str = r#"{"noun":{"number":"pl","case":"nom","gender":"","tense":"","person":""},"verb":{"number":"","case":"","gender":"","tense":"inf","person":""},"adj":{"number":"pl","case":"nom","gender":"","tense":"base","person":""}}"#;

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

#[test]
fn request_payload_includes_schema_and_token_budget() {
    let body = morph_request_body(Lang::En, "two suns");
    let config = &body["generationConfig"];
    assert!(config["maxOutputTokens"].as_u64().unwrap() >= 256);
    assert_eq!(config["responseMimeType"], "application/json");
    let schema = &config["responseSchema"];
    assert_eq!(schema, &morph_response_schema());
    assert_eq!(schema["type"], "OBJECT");
    let required = schema["required"].as_array().unwrap();
    for slot in ["noun", "verb", "adj"] {
        assert!(required.iter().any(|item| item == slot));
        assert_eq!(schema["properties"][slot]["type"], "OBJECT");
    }
    assert_eq!(
        schema["properties"]["noun"]["properties"]["number"]["enum"],
        serde_json::json!(["sg", "pl"])
    );
    assert_eq!(
        schema["properties"]["verb"]["properties"]["tense"]["enum"],
        serde_json::json!(["inf", "past", "pres", "fut", "ing", "gerund", "imp"])
    );
    assert_eq!(
        schema["properties"]["adj"]["properties"]["number"]["enum"],
        serde_json::json!(["sg", "pl"])
    );
    assert!(
        schema["properties"]["noun"]["required"]
            .as_array()
            .unwrap()
            .iter()
            .any(|item| item == "number")
    );
    assert!(
        schema["properties"]["verb"]["required"]
            .as_array()
            .unwrap()
            .iter()
            .any(|item| item == "tense")
    );
    assert!(
        schema["properties"]["adj"]["required"]
            .as_array()
            .unwrap()
            .iter()
            .any(|item| item == "number")
    );
}

#[test]
fn parses_direct_json_object() {
    let target = parse_morph_json(SAMPLE).unwrap();
    assert_eq!(target.noun.number, "pl");
    assert_eq!(target.verb.tense, "inf");
}

#[test]
fn parses_single_element_array_wrapper() {
    let wrapped = format!("[{SAMPLE}]");
    let target = parse_morph_json(&wrapped).unwrap();
    assert_eq!(target.noun.number, "pl");
    assert_eq!(target.adj.tense, "base");
}

#[test]
fn rejects_empty_array_truncated_and_malformed_json() {
    assert!(parse_morph_json("[]").is_err());
    assert!(parse_morph_json(r#"{"noun":{"number":"pl""#).is_err());
    assert!(parse_morph_json("not json").is_err());
}

#[test]
fn rejects_empty_incomplete_and_blank_morph_objects() {
    let blank = r#"{"noun":{"number":"","case":"","gender":"","tense":"","person":""},"verb":{"number":"","case":"","gender":"","tense":"","person":""},"adj":{"number":"","case":"","gender":"","tense":"","person":""}}"#;
    for raw in [
        "{}",
        "[{}]",
        r#"{"noun":{}}"#,
        r#"{"noun":[]}"#,
        r#"{"noun":{"number":"pl"},"adj":{"number":"pl"}}"#,
        r#"{"noun":{"number":"pl"},"verb":{"tense":"pres"}}"#,
        blank,
    ] {
        assert!(parse_morph_json(raw).is_err(), "{raw}");
    }
}
