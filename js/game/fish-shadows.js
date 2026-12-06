import { waterPlaceAt } from '../core/world.js';
import { fishShadowCount, rollFish } from '../core/creatures.js';
import { shuffle } from '../core/rng.js';

// Each disconnected pond has its own quota. Bridges may split a river into several stretches.
function waterGroups(world) {
  const groups = new Map(), ponds = new Set();
  for (let y = 0; y < world.h; y++) for (let x = 0; x < world.w; x++) {
    const place = waterPlaceAt(world, x, y);
    if (!place) continue;
    if (place === 'pond') { ponds.add(y * world.w + x); continue; }
    if (!groups.has(place)) groups.set(place, []);
    groups.get(place).push({ x, y });
  }
  const result = [...groups.entries()];
  while (ponds.size) {
    const queue = [ponds.values().next().value], cells = [];
    ponds.delete(queue[0]);
    for (let i = 0; i < queue.length; i++) {
      const n = queue[i];
      cells.push({ x: n % world.w, y: Math.floor(n / world.w) });
      for (const neighbor of [n-1,n+1,n-world.w,n+world.w]) if (ponds.delete(neighbor)) queue.push(neighbor);
    }
    result.push(['pond', cells]);
  }
  return result;
}
export function spawnShadows(state, date, rng = Math.random) {
  const result = [];
  for (const [place, cells] of waterGroups(state.world)) {
    for (const cell of shuffle(rng, cells).slice(0, fishShadowCount(place))) {
      const fish = rollFish(rng, date, place, state.day.weather);
      if (fish) result.push({ ...cell, place, fish, size: fish.shadow, angle: rng() * 2 * Math.PI });
    }
  }
  return result;
}
export function moveShadows(world, shadows, dt, hooked) {
  for (const s of shadows) {
    if (s === hooked) continue;
    const x = s.x + Math.cos(s.angle) * dt * 0.23, y = s.y + Math.sin(s.angle) * dt * 0.23;
    if (waterPlaceAt(world, Math.round(x), Math.round(y)) === s.place) Object.assign(s, { x, y });
    else s.angle += 1.9;
  }
}
