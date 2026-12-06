// 씨앗(seed) 기반 난수. 같은 씨앗·같은 키면 언제나 같은 결과 (Lead 기반 파일, DESIGN.md 8.1)
export function hashString(str) {
  let h = 2166136261 >>> 0;
  const s = String(str);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 예: rngFor(state.seed, 'shells', dayKey)
export function rngFor(seed, ...keys) {
  return mulberry32(hashString([seed, ...keys].join('|')));
}

export function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

export function weightedPick(rng, entries, weightOf = (e) => e.weight ?? 1) {
  let total = 0;
  for (const e of entries) total += Math.max(0, weightOf(e));
  if (total <= 0) return undefined;
  let r = rng() * total;
  for (const e of entries) {
    r -= Math.max(0, weightOf(e));
    if (r < 0) return e;
  }
  return entries[entries.length - 1];
}

export function shuffle(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
