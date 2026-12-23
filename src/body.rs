use serde::Deserialize;

use crate::target::MorphTarget;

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
    pub offset_nouns: usize,
    #[serde(default)]
    pub offset_verbs: usize,
    #[serde(default)]
    pub offset_adjectives: usize,
    #[serde(default)]
    pub offset_prepositions: usize,
    #[serde(default)]
    pub limit_nouns: usize,
    #[serde(default)]
    pub limit_verbs: usize,
    #[serde(default)]
    pub limit_adjectives: usize,
    #[serde(default)]
    pub limit_prepositions: usize,
    #[serde(default)]
    pub pos: String,
    #[serde(default)]
    pub q: String,
    #[serde(default)]
    pub seed_nouns: u64,
    #[serde(default)]
    pub seed_verbs: u64,
    #[serde(default)]
    pub seed_adjectives: u64,
    #[serde(default)]
    pub seed_prepositions: u64,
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
