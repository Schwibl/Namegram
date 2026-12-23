use serde::Deserialize;
use serde_json::json;

use crate::lang::Lang;
use crate::morph::{RemainIn, morph_model};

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

pub async fn suggest_forms(
    lang: Lang,
    sentence: &str,
    word: &str,
    remaining: &[RemainIn],
) -> Result<Vec<String>, String> {
    let key = std::env::var("GEMINI_API_KEY").unwrap_or_default();
    if key.trim().is_empty() {
        return Ok(Vec::new());
    }
    let model = morph_model();
    let prompt = build_prompt(lang, sentence, word, remaining);
    let url = format!("{GEMINI_URL}/{model}:generateContent");
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(8))
        .build()
        .map_err(|err| err.to_string())?;
    let body = json!({
        "contents": [{ "parts": [{ "text": prompt }] }],
        "generationConfig": {
            "temperature": 0.4,
            "maxOutputTokens": 512,
            "responseMimeType": "application/json"
        }
    });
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
        .unwrap_or_else(|| "[]".to_string());
    Ok(parse_suggestions(&text))
}

fn parse_suggestions(text: &str) -> Vec<String> {
    if let Ok(list) = serde_json::from_str::<Vec<String>>(text) {
        return list;
    }
    if let Ok(value) = serde_json::from_str::<serde_json::Value>(text)
        && let Some(list) = value.get("suggestions").and_then(|item| item.as_array())
    {
        return list
            .iter()
            .filter_map(|item| item.as_str().map(|word| word.to_string()))
            .collect();
    }
    Vec::new()
}

fn build_prompt(lang: Lang, sentence: &str, word: &str, remaining: &[RemainIn]) -> String {
    let lang_name = match lang {
        Lang::En => "English",
        Lang::Ru => "Russian",
    };
    let remain = remaining
        .iter()
        .map(|item| format!("{}:{}", item.letter, item.left))
        .collect::<Vec<_>>()
        .join(", ");
    format!(
        "You suggest natural {lang_name} morphological variants for a word game. \
Current sentence: {sentence}. Focus word: {word}. Remaining letters with counts: {remain}. \
Russian yo is folded to ye. Return JSON only: {{\"suggestions\":[\"...\"]}} with at most 16 variants. \
Each variant must be a single word using only remaining letters and no more than each count. \
Include plural, tense, case, gender, and number forms when natural. Do not invent unavailable letters."
    )
}
