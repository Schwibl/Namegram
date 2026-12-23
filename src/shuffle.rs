pub fn shuffle_order(len: usize, seed: u64) -> Vec<usize> {
    let mut order: Vec<usize> = (0..len).collect();
    if seed == 0 || len < 2 {
        return order;
    }
    let mut state = seed;
    for i in (1..len).rev() {
        state = splitmix64(state);
        let j = (state as usize) % (i + 1);
        order.swap(i, j);
    }
    order
}

fn splitmix64(mut state: u64) -> u64 {
    state = state.wrapping_add(0x9E3779B97F4A7C15);
    let mut z = state;
    z = (z ^ (z >> 30)).wrapping_mul(0xBF58476D1CE4E5B9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94D049BB133111EB);
    z ^ (z >> 31)
}
