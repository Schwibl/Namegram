use serde::Deserialize;
use serde_json::{Value, json};

use crate::lang::Lang;
use crate::morph::morph_model;
use crate::target::MorphTarget;

const GEMINI_URL: &str = "https://generativelanguage.googleapis.com/v1beta/models";

#[derive(Debug, Deserialize)]
struct GeminiResponse {
    candidates: Option<Vec<GeminiCandidate>>,
}

#[derive(Debug, Deserialize)]
struct GeminiCandidate {
    content: Option<GeminiContent>,
}

#[derive(Debug, Deserialize)]
struct GeminiContent {
    parts: Option<Vec<GeminiPart>>,
}

#[derive(Debug, Deserialize)]
struct GeminiPart {
    text: Option<String>,
}

pub fn morph_request_body(lang: Lang, sentence: &str) -> Value {
    json!({
        "contents": [{ "parts": [{ "text": build_prompt(lang, sentence) }] }],
        "generationConfig": {
            "temperature": 0.1,
            "maxOutputTokens": 256,
            "responseMimeType": "application/json",
            "responseSchema": morph_response_schema()
        }
    })
}

pub fn morph_response_schema() -> Value {
    json!({
        "type": "OBJECT",
        "properties": {
            "noun": noun_schema(),
            "verb": verb_schema(),
            "adj": adj_schema()
        },
        "required": ["noun", "verb", "adj"]
    })
}

fn noun_schema() -> Value {
    json!({
        "type": "OBJECT",
        "properties": {
            "number": { "type": "STRING", "enum": ["sg", "pl"] },
            "case": { "type": "STRING", "description": "nom|gen|dat|acc|inst|prep or empty" },
            "gender": { "type": "STRING", "description": "m|f|n or empty" }
        },
        "required": ["number"]
    })
}

fn verb_schema() -> Value {
    json!({
        "type": "OBJECT",
        "properties": {
            "tense": { "type": "STRING", "enum": ["inf", "past", "pres", "fut", "ing", "gerund", "imp"] },
            "number": { "type": "STRING", "description": "sg|pl or empty" },
            "person": { "type": "STRING", "description": "1|2|3 or empty" },
            "gender": { "type": "STRING", "description": "m|f|n or empty" }
        },
        "required": ["tense"]
    })
}

fn adj_schema() -> Value {
    json!({
        "type": "OBJECT",
        "properties": {
            "number": { "type": "STRING", "enum": ["sg", "pl"] },
            "case": { "type": "STRING", "description": "nom|gen|dat|acc|inst|prep or empty" },
            "gender": { "type": "STRING", "description": "m|f|n or empty" },
            "tense": { "type": "STRING", "description": "base|comparative|superlative or empty" }
        },
        "required": ["number"]
    })
}

pub fn parse_morph_json(text: &str) -> Result<MorphTarget, String> {
    let parsed: Value =
        serde_json::from_str(text.trim()).map_err(|_| "gemini parse failed".to_string())?;
    let value = match parsed {
        Value::Array(mut items) if items.len() == 1 => items.remove(0),
        other => other,
    };
    let object = value
        .as_object()
        .ok_or_else(|| "gemini parse failed".to_string())?;
    for slot in ["noun", "verb", "adj"] {
        if !object.get(slot).is_some_and(Value::is_object) {
            return Err("gemini parse failed".to_string());
        }
    }
    let target: MorphTarget =
        serde_json::from_value(value).map_err(|_| "gemini parse failed".to_string())?;
    if morph_fields_empty(&target) {
        return Err("gemini parse failed".to_string());
    }
    Ok(target)
}

fn morph_fields_empty(target: &MorphTarget) -> bool {
    [
        &target.noun.number,
        &target.noun.case,
        &target.noun.gender,
        &target.noun.tense,
        &target.noun.person,
        &target.verb.number,
        &target.verb.case,
        &target.verb.gender,
        &target.verb.tense,
        &target.verb.person,
        &target.adj.number,
        &target.adj.case,
        &target.adj.gender,
        &target.adj.tense,
        &target.adj.person,
    ]
    .iter()
    .all(|field| field.trim().is_empty())
}

pub async fn suggest_target(lang: Lang, sentence: &str) -> Result<MorphTarget, String> {
    let key = std::env::var("GEMINI_API_KEY").unwrap_or_default();
    if key.trim().is_empty() {
        return Err("morph unconfigured".into());
    }
    let model = morph_model();
    let url = format!("{GEMINI_URL}/{model}:generateContent");
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(6))
        .build()
        .map_err(|err| err.to_string())?;
    let body = morph_request_body(lang, sentence);
    let response = client
        .post(url)
        .header("x-goog-api-key", key)
        .json(&body)
        .send()
        .await
        .map_err(|_| "gemini request failed".to_string())?;
    if !response.status().is_success() {
        return Err("gemini request failed".to_string());
    }
    let parsed: GeminiResponse = response
        .json()
        .await
        .map_err(|_| "gemini parse failed".to_string())?;
    let text = parsed
        .candidates
        .unwrap_or_default()
        .into_iter()
        .find_map(|candidate| {
            candidate
                .content
                .and_then(|content| content.parts)
                .and_then(|parts| parts.into_iter().find_map(|part| part.text))
        })
        .unwrap_or_default();
    parse_morph_json(&text)
}

fn build_prompt(lang: Lang, sentence: &str) -> String {
    match lang {
        Lang::En => format!(
            "Return JSON only for the most likely next English noun, verb, and adjective forms after this sentence: {sentence}. \
Never leave noun.number, verb.tense, or adj.number empty. \
noun.number is sg or pl. verb.tense is inf, past, pres, fut, ing, gerund, or imp. adj.number is sg or pl. adj.tense is base, comparative, or superlative. \
Use empty strings only for fields that do not apply in English, such as case, gender, person, and unused number or tense. \
Example: two suns -> noun.number=pl, verb.tense=pres, adj.number=pl, adj.tense=base. No extra keys."
        ),
        Lang::Ru => format!(
            "Return JSON only for the most likely next Russian noun, verb, and adjective forms after this sentence: {sentence}. \
Never leave noun.number, verb.tense, or adj.number empty. \
noun and adj use number sg or pl, case nom gen dat acc inst or prep, gender m f or n. \
verb uses tense inf past pres fut ing gerund or imp, number sg or pl, person 1 2 or 3, gender m f or n. \
adj.tense is base, comparative, or superlative. \
Example: синий слон -> noun.number=sg, case=nom, gender=m, verb.tense=pres, person=3, number=sg, adj.number=sg, case=nom, gender=m, tense=base. No extra keys."
        ),
    }
}
