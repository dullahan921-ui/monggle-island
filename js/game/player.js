import { frontTile } from '../core/world.js';

const speeds = { sneak: 1.6, walk: 3.2, run: 5.5 };
const radius = 0.24;

export function fits(x, y, walkable) {
  for (let ty = Math.floor(y - radius); ty <= Math.floor(y + radius); ty++) {
    for (let tx = Math.floor(x - radius); tx <= Math.floor(x + radius); tx++) {
      const dx = Math.max(tx - x, 0, x - tx - 1);
      const dy = Math.max(ty - y, 0, y - ty - 1);
      if (dx * dx + dy * dy < radius * radius && !walkable(tx, ty)) return false;
    }
  }
  return true;
}

export function movePlayer(player, stick, speed, dt, walkable) {
  const length = Math.hypot(stick.x, stick.y);
  if (!length || dt <= 0) return 0;
  player.facing = Math.abs(stick.x) > Math.abs(stick.y)
    ? (stick.x > 0 ? 'right' : 'left') : (stick.y > 0 ? 'down' : 'up');
  const distance = speeds[speed] * dt;
  const steps = Math.ceil(distance / radius);
  const dx = stick.x / length * distance / steps;
  const dy = stick.y / length * distance / steps;
  const { x, y } = player;
  for (let i = 0; i < steps; i++) {
    if (fits(player.x + dx, player.y, walkable)) player.x += dx;
    if (fits(player.x, player.y + dy, walkable)) player.y += dy;
  }
  return Math.hypot(player.x - x, player.y - y);
}

export function findTarget(player, at) {
  const front = frontTile(player.x, player.y, player.facing);
  return at(front.x, front.y) ?? at(Math.floor(player.x), Math.floor(player.y), true) ?? null;
}
