use serde::Deserialize;
use serde_json::{Value, json};

use crate::cache::{cache_get, cache_key, cache_put};
use crate::dict::glossary_counts;
use crate::gemini::suggest_target;
use crate::heuristic::heuristic_target;
use crate::lang::Lang;
use crate::limit::allow_morph;
use crate::lookup::{WordsQuery, default_limit, find_words};
use crate::morph::{MorphRequest, MorphResult, RemainIn, morph_configured, morph_model};
use crate::target::MorphTarget;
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
    pub query_nouns: String,
    #[serde(default)]
    pub query_verbs: String,
    #[serde(default)]
    pub query_adjectives: String,
    #[serde(default)]
    pub query_prepositions: String,
    #[serde(default)]
    pub offset: usize,
    #[serde(default)]
    pub limit: Option<usize>,
    #[serde(default)]
    pub target: Option<MorphTarget>,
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
    reject_len(&body.query_nouns, 32)?;
    reject_len(&body.query_verbs, 32)?;
    reject_len(&body.query_adjectives, 32)?;
    reject_len(&body.query_prepositions, 32)?;
    let result = find_words(WordsQuery {
        name: &body.name,
        lang,
        used_text: &body.used_text,
        query: &body.query,
        queries: crate::lookup::GroupQueries {
            nouns: &body.query_nouns,
            verbs: &body.query_verbs,
            adjectives: &body.query_adjectives,
            prepositions: &body.query_prepositions,
        },
        offset: body.offset,
        limit: body.limit.unwrap_or_else(default_limit),
        target: body.target,
    });
    serde_json::to_value(result).map_err(|err| err.to_string())
}

pub fn validate_payload(body: ValidateBody) -> Result<Value, String> {
    let lang = Lang::parse(&body.lang).ok_or_else(|| "unsupported language".to_string())?;
    reject_len(&body.name, MAX_NAME)?;
    reject_len(&body.text, MAX_TEXT)?;
    serde_json::to_value(validate_text(&body.name, lang, &body.text)).map_err(|err| err.to_string())
}

pub async fn morph_payload(body: MorphRequest, ip: &str) -> Result<Value, String> {
    let lang = Lang::parse(&body.lang).ok_or_else(|| "unsupported language".to_string())?;
    reject_len(&body.sentence, MAX_TEXT)?;
    let fallback = heuristic_target(lang, &body.sentence);
    if !morph_configured() {
        return Ok(json!(MorphResult {
            configured: false,
            cached: false,
            target: fallback,
            model: morph_model(),
        }));
    }
    let key = cache_key(lang, &body.sentence);
    if let Some(target) = cache_get(&key) {
        return Ok(json!(MorphResult {
            configured: true,
            cached: true,
            target,
            model: morph_model(),
        }));
    }
    if !allow_morph(ip) {
        return Ok(json!(MorphResult {
            configured: true,
            cached: false,
            target: fallback,
            model: morph_model(),
        }));
    }
    match suggest_target(lang, &body.sentence).await {
        Ok(target) => {
            cache_put(key, target.clone());
            Ok(json!(MorphResult {
                configured: true,
                cached: false,
                target,
                model: morph_model(),
            }))
        }
        Err(_) => Ok(json!(MorphResult {
            configured: true,
            cached: false,
            target: fallback,
            model: morph_model(),
        })),
    }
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
