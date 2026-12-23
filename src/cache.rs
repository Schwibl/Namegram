use std::collections::HashMap;
use std::sync::{Mutex, OnceLock};

use crate::lang::Lang;
use crate::target::MorphTarget;

static CACHE: OnceLock<Mutex<HashMap<String, MorphTarget>>> = OnceLock::new();

pub fn cache_key(lang: Lang, sentence: &str) -> String {
    let tail = sentence
        .split_whitespace()
        .rev()
        .take(4)
        .collect::<Vec<_>>()
        .into_iter()
        .rev()
        .collect::<Vec<_>>()
        .join(" ")
        .to_lowercase()
        .replace('ё', "е");
    format!("{}:{tail}", if lang == Lang::Ru { "ru" } else { "en" })
}

pub fn cache_get(key: &str) -> Option<MorphTarget> {
    CACHE
        .get_or_init(|| Mutex::new(HashMap::new()))
        .lock()
        .ok()
        .and_then(|map| map.get(key).cloned())
}

pub fn cache_put(key: String, target: MorphTarget) {
    if let Ok(mut map) = CACHE.get_or_init(|| Mutex::new(HashMap::new())).lock() {
        if map.len() > 512 {
            map.clear();
        }
        map.insert(key, target);
    }
}
