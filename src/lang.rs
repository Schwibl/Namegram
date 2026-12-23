use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Lang {
    En,
    Ru,
}

impl Lang {
    pub fn parse(value: &str) -> Option<Self> {
        match value.trim().to_ascii_lowercase().as_str() {
            "en" | "english" => Some(Self::En),
            "ru" | "russian" => Some(Self::Ru),
            _ => None,
        }
    }

    pub fn alphabet(self) -> &'static [char] {
        match self {
            Self::En => &[
                'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p',
                'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
            ],
            Self::Ru => &[
                'а', 'б', 'в', 'г', 'д', 'е', 'ж', 'з', 'и', 'й', 'к', 'л', 'м', 'н', 'о', 'п',
                'р', 'с', 'т', 'у', 'ф', 'х', 'ц', 'ч', 'ш', 'щ', 'ъ', 'ы', 'ь', 'э', 'ю', 'я',
            ],
        }
    }

    pub fn fold(self, ch: char) -> Option<char> {
        let lower = ch.to_lowercase().next()?;
        match self {
            Self::En => {
                if lower.is_ascii_lowercase() {
                    Some(lower)
                } else {
                    None
                }
            }
            Self::Ru => {
                let mapped = if lower == 'ё' { 'е' } else { lower };
                if ('а'..='я').contains(&mapped) {
                    Some(mapped)
                } else {
                    None
                }
            }
        }
    }

    pub fn index(self, ch: char) -> Option<usize> {
        let folded = self.fold(ch)?;
        self.alphabet().iter().position(|item| *item == folded)
    }
}
