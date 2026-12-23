use serde::Serialize;

use crate::lang::Lang;
use crate::normalize::normalize_text;

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct LetterTile {
    pub letter: String,
    pub total: u8,
    pub left: u8,
}

#[derive(Clone, Debug)]
pub struct Budget {
    pub lang: Lang,
    pub totals: Vec<u8>,
    pub used: Vec<u8>,
    pub order: Vec<char>,
    pub yo_folded: bool,
}

impl Budget {
    pub fn from_name(name: &str, lang: Lang) -> Self {
        let normalized = normalize_text(name, lang);
        let alpha = lang.alphabet();
        let mut totals = vec![0u8; alpha.len()];
        let mut order = Vec::new();
        for ch in &normalized.letters {
            if let Some(index) = lang.index(*ch) {
                if totals[index] == 0 {
                    order.push(*ch);
                }
                totals[index] = totals[index].saturating_add(1);
            }
        }
        Self {
            lang,
            totals,
            used: vec![0u8; alpha.len()],
            order,
            yo_folded: normalized.yo_folded,
        }
    }

    pub fn apply_used(&mut self, text: &str) -> Vec<LetterTile> {
        self.used = vec![0u8; self.totals.len()];
        let mut excess = Vec::new();
        for ch in text.chars() {
            if ch.is_whitespace() || is_separator(ch) {
                continue;
            }
            if let Some(folded) = self.lang.fold(ch) {
                let index = self.lang.index(folded).unwrap_or(0);
                self.used[index] = self.used[index].saturating_add(1);
                if self.used[index] > self.totals[index] {
                    bump_excess(&mut excess, folded, self.used[index] - self.totals[index]);
                }
            } else {
                bump_excess(&mut excess, ch, 1);
            }
        }
        excess
    }

    pub fn remaining_counts(&self) -> Vec<u8> {
        self.totals
            .iter()
            .zip(self.used.iter())
            .map(|(total, used)| total.saturating_sub(*used))
            .collect()
    }

    pub fn tiles(&self) -> Vec<LetterTile> {
        self.order
            .iter()
            .map(|ch| {
                let index = self.lang.index(*ch).unwrap_or(0);
                LetterTile {
                    letter: ch.to_string(),
                    total: self.totals[index],
                    left: self.totals[index].saturating_sub(self.used[index]),
                }
            })
            .collect()
    }

    pub fn total_letters(&self) -> u32 {
        self.totals.iter().map(|n| u32::from(*n)).sum()
    }

    pub fn used_letters(&self) -> u32 {
        self.used
            .iter()
            .zip(self.totals.iter())
            .map(|(used, total)| u32::from((*used).min(*total)))
            .sum()
    }

    pub fn remaining_letters(&self) -> u32 {
        self.total_letters().saturating_sub(self.used_letters())
    }

    pub fn fits(&self, word: &str) -> bool {
        let remaining = self.remaining_counts();
        let mut need = vec![0u8; remaining.len()];
        for ch in word.chars() {
            if ch.is_whitespace() || is_separator(ch) {
                continue;
            }
            let Some(index) = self.lang.index(ch) else {
                return false;
            };
            need[index] = need[index].saturating_add(1);
            if need[index] > remaining[index] {
                return false;
            }
        }
        !need.iter().all(|n| *n == 0)
    }
}

fn is_separator(ch: char) -> bool {
    ch.is_ascii_punctuation()
        || matches!(
            ch,
            '«' | '»'
                | '„'
                | '“'
                | '”'
                | '’'
                | '‘'
                | '…'
                | '№'
                | '\u{2010}'
                | '\u{2011}'
                | '\u{2012}'
                | '\u{2013}'
                | '\u{2014}'
                | '\u{2015}'
        )
}

fn bump_excess(excess: &mut Vec<LetterTile>, ch: char, extra: u8) {
    if let Some(tile) = excess.iter_mut().find(|tile| tile.letter == ch.to_string()) {
        tile.left = extra;
        tile.total = extra;
        return;
    }
    excess.push(LetterTile {
        letter: ch.to_string(),
        total: extra,
        left: extra,
    });
}
