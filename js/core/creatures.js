import { hour, inHours, inMonths, month } from './clock.js';
import { weightedPick } from './rng.js';
import { FISH } from '../data/fish.js';
import { BUGS } from '../data/bugs.js';

function activeAt({ hours, months }, h, m) {
  return inHours(h, hours) && inMonths(m, months);
}

export function availableFish(now, place, weather) {
  const h = hour(now);
  const m = month(now);
  return FISH.filter((fish) => (place == null || fish.place === place)
    && activeAt(fish, h, m) && (fish.weather === 'any' || fish.weather === weather));
}

export function availableBugs(now, spot, weather) {
  const h = hour(now);
  const m = month(now);
  return BUGS.filter((bug) => bug.spot !== 'none' && (spot == null || bug.spot === spot)
    && activeAt(bug, h, m) && (bug.weather === 'any' || bug.weather === weather
      || (bug.weather === 'dry' && (weather === 'sunny' || weather === 'cloudy'))));
}

export function rollFish(rng, now, place, weather) {
  return weightedPick(rng, availableFish(now, place, weather));
}

export function rollBug(rng, now, spot, weather) {
  return weightedPick(rng, availableBugs(now, spot, weather));
}

// 연못과 강어귀 수량은 구역 하나 기준이다.
const SHADOW_COUNTS = new Map([['river', 6], ['sea', 8], ['pond', 2], ['rivermouth', 2]]);

export function fishShadowCount(place) {
  return SHADOW_COUNTS.get(place) ?? 0;
}
