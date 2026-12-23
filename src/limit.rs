use std::collections::HashMap;
use std::sync::{Mutex, OnceLock};
use std::time::{Duration, Instant};

const WINDOW: Duration = Duration::from_secs(60);
const MAX_HITS: u32 = 30;

struct Bucket {
    start: Instant,
    count: u32,
}

static LIMITS: OnceLock<Mutex<HashMap<String, Bucket>>> = OnceLock::new();

pub fn allow_morph(ip: &str) -> bool {
    allow_at(ip, Instant::now(), MAX_HITS, WINDOW)
}

fn allow_at(ip: &str, now: Instant, max_hits: u32, window: Duration) -> bool {
    let Ok(mut map) = LIMITS.get_or_init(|| Mutex::new(HashMap::new())).lock() else {
        return true;
    };
    if map.len() > 2048 {
        map.retain(|_, bucket| now.duration_since(bucket.start) < window);
    }
    let key = if ip.trim().is_empty() {
        "unknown".to_string()
    } else {
        ip.trim().to_string()
    };
    let bucket = map.entry(key).or_insert(Bucket {
        start: now,
        count: 0,
    });
    if now.duration_since(bucket.start) >= window {
        bucket.start = now;
        bucket.count = 0;
    }
    if bucket.count >= max_hits {
        return false;
    }
    bucket.count += 1;
    true
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn blocks_after_window_budget() {
        let ip = "203.0.113.9";
        let now = Instant::now();
        for _ in 0..3 {
            assert!(allow_at(ip, now, 3, Duration::from_secs(60)));
        }
        assert!(!allow_at(ip, now, 3, Duration::from_secs(60)));
        assert!(allow_at("203.0.113.10", now, 3, Duration::from_secs(60)));
        assert!(allow_at(
            ip,
            now + Duration::from_secs(61),
            3,
            Duration::from_secs(60)
        ));
    }
}
