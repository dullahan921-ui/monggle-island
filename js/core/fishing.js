import { randInt } from './rng.js';

export function startFishing({ fish, rng }) {
  const approachMs = randInt(rng, 1000, 2500);
  const nibbleCount = randInt(rng, 1, 4);
  return {
    fish,
    phase: 'approach',
    remainingMs: approachMs,
    nibbleIntervals: Array.from({ length: nibbleCount }, () => randInt(rng, 800, 2000)),
    nextNibble: 0,
    biteWindowMs: fish.shadow >= 5 ? 450 : 600,
    events: [],
  };
}

// 시간이 한 프레임에서 여러 단계를 지나도 신호는 순서대로 쌓인다. 사용한 신호는 호출부에서 꺼낸다.
export function updateFishing(fs, dtMs) {
  if (!Number.isFinite(dtMs) || dtMs <= 0) return fs.phase;
  while (fs.remainingMs > 0 && dtMs >= fs.remainingMs) {
    dtMs -= fs.remainingMs;
    fs.remainingMs = 0;
    if (fs.phase === 'bite') {
      fs.phase = 'escaped';
    } else if (fs.nextNibble < fs.nibbleIntervals.length) {
      fs.phase = 'nibble';
      fs.remainingMs = fs.nibbleIntervals[fs.nextNibble++];
      fs.events.push({ type: 'sfx', name: 'nibble', vibrateMs: 30 });
    } else {
      fs.phase = 'bite';
      fs.remainingMs = fs.biteWindowMs;
      fs.events.push({ type: 'sfx', name: 'bite', vibrateMs: 120 });
    }
  }
  fs.remainingMs = Math.max(0, fs.remainingMs - dtMs);
  return fs.phase;
}

export function pressFishing(fs) {
  if (fs.phase === 'caught') return 'caught';
  if (fs.phase === 'escaped') return 'late';
  if (fs.phase === 'bite') {
    fs.phase = 'caught';
  } else {
    fs.phase = 'early';
  }
  fs.remainingMs = 0;
  return fs.phase;
}

export function rollSize(fish, rng) {
  const [min, max] = fish.sizeCm;
  return randInt(rng, min, max);
}
