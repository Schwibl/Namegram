use serde::Deserialize;
use serde_json::json;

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

pub async fn suggest_target(lang: Lang, sentence: &str) -> Result<MorphTarget, String> {
    let key = std::env::var("GEMINI_API_KEY").unwrap_or_default();
    if key.trim().is_empty() {
        return Err("morph unconfigured".into());
    }
    let model = morph_model();
    let prompt = build_prompt(lang, sentence);
    let url = format!("{GEMINI_URL}/{model}:generateContent");
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(6))
        .build()
        .map_err(|err| err.to_string())?;
    let body = json!({
        "contents": [{ "parts": [{ "text": prompt }] }],
        "generationConfig": {
            "temperature": 0.1,
            "maxOutputTokens": 80,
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
        .unwrap_or_default();
    serde_json::from_str::<MorphTarget>(&text).map_err(|_| "gemini parse failed".to_string())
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
