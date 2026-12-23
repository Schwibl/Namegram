use namegram::lang::Lang;
use namegram::lookup::{
    GroupSeeds, WordsQuery, empty_pages, empty_queries, empty_seeds, find_words,
};

fn query<'a>(name: &'a str, lang: Lang) -> WordsQuery<'a> {
    WordsQuery {
        name,
        lang,
        used_text: "",
        query: "",
        queries: empty_queries(),
        offset: 0,
        offsets: empty_pages(),
        limits: empty_pages(),
        pos: "",
        seeds: empty_seeds(),
        limit: 120,
        target: None,
    }
}

#[test]
fn default_order_prefers_longer_words() {
    let result = find_words(query("Ruslan Ershov", Lang::En));
    let items = &result.groups.nouns.items;
    assert!(items.len() > 2);
    assert!(items[0].text.len() >= items[1].text.len());
}

#[test]
fn seeded_pages_do_not_repeat_words() {
    let mut first = query("", Lang::En);
    first.seeds = GroupSeeds {
        nouns: 42,
        verbs: 0,
        adjectives: 0,
        prepositions: 0,
    };
    let page1 = find_words(first);
    let mut second = query("", Lang::En);
    second.pos = "noun";
    second.offsets.nouns = page1.groups.nouns.next_offset;
    second.seeds = GroupSeeds {
        nouns: 42,
        verbs: 0,
        adjectives: 0,
        prepositions: 0,
    };
    let page2 = find_words(second);
    let seen: Vec<_> = page1
        .groups
        .nouns
        .items
        .iter()
        .map(|chip| chip.text.clone())
        .collect();
    assert!(
        page2
            .groups
            .nouns
            .items
            .iter()
            .all(|chip| !seen.contains(&chip.text))
    );
    let plain = find_words(query("", Lang::En));
    assert_ne!(
        page1.groups.nouns.items[0].text,
        plain.groups.nouns.items[0].text
    );
}
