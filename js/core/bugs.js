import { shuffle } from './rng.js';
import { rollBug } from './creatures.js';

export function shouldFlee(bug, distTiles, speedClass) {
  if (speedClass === 'walk' || speedClass === 'run') return distTiles <= bug.alert;
  return speedClass === 'sneak' && bug.wary && distTiles <= bug.alert / 2;
}

const DIRECTIONS = new Map([
  ['up', [0, -1]],
  ['right', [1, 0]],
  ['down', [0, 1]],
  ['left', [-1, 0]],
]);

export function netHits({ px, py, facing }, { bx, by }) {
  const direction = DIRECTIONS.get(facing);
  if (!direction) return false;
  const [fx, fy] = direction;
  const dx = bx - px;
  const dy = by - py;
  const forward = dx * fx + dy * fy;
  const sideways = dx * fy - dy * fx;
  return forward > 0 && forward >= Math.abs(sideways) && Math.hypot(dx, dy) <= 1.3;
}

export function chooseBugsForSpots(rng, now, weather, spots) {
  const bugs = [];
  const occupied = new Set();
  for (const { spot, x, y } of shuffle(rng, spots)) {
    const tile = `${x},${y}`;
    if (occupied.has(tile)) continue;
    const bug = rollBug(rng, now, spot, weather);
    if (!bug) continue;
    occupied.add(tile);
    bugs.push({ bugId: bug.id, x, y });
    if (bugs.length === 7) break;
  }
  return bugs;
}
