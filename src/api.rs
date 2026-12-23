use serde::Deserialize;
use serde_json::{Value, json};

use crate::dict::glossary_counts;
use crate::gemini::suggest_forms;
use crate::lang::Lang;
use crate::lookup::{WordsQuery, default_limit, find_words};
use crate::morph::{
    MorphRequest, MorphResult, RemainIn, filter_candidates, morph_configured, morph_model,
};
use crate::validate::validate_text;

const MAX_NAME: usize = 80;
const MAX_TEXT: usize = 240;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WordsBody {
    pub name: String,
    pub lang: String,
    #[serde(default)]
    pub used_text: String,
    #[serde(default)]
    pub query: String,
    #[serde(default)]
    pub offset: usize,
    #[serde(default)]
    pub limit: Option<usize>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ValidateBody {
    pub name: String,
    pub lang: String,
    #[serde(default)]
    pub text: String,
}

pub fn health_payload() -> Value {
    json!({
        "ok": true,
        "glossary": glossary_counts(),
        "morphConfigured": morph_configured(),
    })
}

pub fn words_payload(body: WordsBody) -> Result<Value, String> {
    let lang = Lang::parse(&body.lang).ok_or_else(|| "unsupported language".to_string())?;
    reject_len(&body.name, MAX_NAME)?;
    reject_len(&body.used_text, MAX_TEXT)?;
    reject_len(&body.query, 32)?;
    let result = find_words(WordsQuery {
        name: &body.name,
        lang,
        used_text: &body.used_text,
        query: &body.query,
        offset: body.offset,
        limit: body.limit.unwrap_or_else(default_limit),
    });
    serde_json::to_value(result).map_err(|err| err.to_string())
}

pub fn validate_payload(body: ValidateBody) -> Result<Value, String> {
    let lang = Lang::parse(&body.lang).ok_or_else(|| "unsupported language".to_string())?;
    reject_len(&body.name, MAX_NAME)?;
    reject_len(&body.text, MAX_TEXT)?;
    serde_json::to_value(validate_text(&body.name, lang, &body.text)).map_err(|err| err.to_string())
}

pub async fn morph_payload(body: MorphRequest) -> Result<Value, String> {
    let lang = Lang::parse(&body.lang).ok_or_else(|| "unsupported language".to_string())?;
    reject_len(&body.sentence, MAX_TEXT)?;
    reject_len(&body.word, 32)?;
    if body.remaining.len() > 40 {
        return Err("too many remaining letters".to_string());
    }
    if !morph_configured() {
        return Ok(json!(MorphResult {
            configured: false,
            suggestions: Vec::new(),
            dropped: 0,
            model: morph_model(),
        }));
    }
    let raw = suggest_forms(lang, &body.sentence, &body.word, &body.remaining)
        .await
        .unwrap_or_default();
    let (suggestions, dropped) = filter_candidates(lang, &body.remaining, &raw);
    Ok(json!(MorphResult {
        configured: true,
        suggestions,
        dropped,
        model: morph_model(),
    }))
}

pub fn parse_json<T: for<'de> Deserialize<'de>>(bytes: &[u8]) -> Result<T, String> {
    serde_json::from_slice(bytes).map_err(|_| "invalid JSON body".to_string())
}

fn reject_len(value: &str, max: usize) -> Result<(), String> {
    if value.chars().count() > max {
        Err("input too long".to_string())
    } else {
        Ok(())
    }
}

pub fn remaining_from_tiles(tiles: &[crate::budget::LetterTile]) -> Vec<RemainIn> {
    tiles
        .iter()
        .map(|tile| RemainIn {
            letter: tile.letter.clone(),
            left: tile.left,
        })
        .collect()
}
