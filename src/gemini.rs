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
            "noun": slot_schema(),
            "verb": slot_schema(),
            "adj": slot_schema()
        },
        "required": ["noun", "verb", "adj"]
    })
}

fn slot_schema() -> Value {
    json!({
        "type": "OBJECT",
        "properties": {
            "number": { "type": "STRING" },
            "case": { "type": "STRING" },
            "gender": { "type": "STRING" },
            "tense": { "type": "STRING" },
            "person": { "type": "STRING" }
        }
    })
}

pub fn parse_morph_json(text: &str) -> Result<MorphTarget, String> {
    let parsed: Value =
        serde_json::from_str(text.trim()).map_err(|_| "gemini parse failed".to_string())?;
    let value = match parsed {
        Value::Array(mut items) if items.len() == 1 => items.remove(0),
        other => other,
    };
    if !value.is_object() {
        return Err("gemini parse failed".to_string());
    }
    serde_json::from_value(value).map_err(|_| "gemini parse failed".to_string())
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
    let lang_name = match lang {
        Lang::En => "English",
        Lang::Ru => "Russian",
    };
    format!(
        "Return tiny JSON only for the next {lang_name} word slots after this sentence: {sentence}. \
Schema: {{\"noun\":{{\"number\":\"sg|pl\",\"case\":\"nom|gen|dat|acc|inst|prep\",\"gender\":\"m|f|n\"}},\
\"verb\":{{\"tense\":\"inf|past|pres|ing|imp\",\"number\":\"sg|pl\",\"person\":\"1|2|3\",\"gender\":\"m|f|n\"}},\
\"adj\":{{\"number\":\"sg|pl\",\"case\":\"nom|gen|dat|acc|inst|prep\",\"gender\":\"m|f|n\",\"tense\":\"base|comparative|superlative\"}}}}. \
Use empty strings when unknown. No extra keys."
    )
}
