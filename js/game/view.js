import { lightLevel, season } from '../core/clock.js';
import { tileAt } from '../core/world.js';
import { getItem } from '../core/items.js';

const maps = new WeakMap();
function terrain(world) {
  if (!maps.has(world)) maps.set(world, { w: world.w, h: world.h, tileAt: (x, y) => tileAt(world, x, y) });
  return maps.get(world);
}

export function followCamera(player, area, viewport, previous, dt) {
  function axis(value, size, pixels, prev) {
    const margin = Math.min(size / 2, pixels / viewport.tileSize / 2);
    const next = prev == null ? value : prev + (value - prev) * (1 - Math.exp(-10 * dt));
    return Math.max(margin, Math.min(size - margin, next));
  }
  return { x: axis(player.x, area.w, viewport.width, previous?.x),
    y: axis(player.y, area.h, viewport.height, previous?.y) };
}

export function buildView(state, now, viewport, frame = {}) {
  const { world, player } = state;
  const room = frame.room;
  const camera = followCamera(player, room ?? world, viewport, frame.camera, frame.dt ?? 0);
  const halfW = viewport.width / (2 * viewport.tileSize) * (state.settings.curve && !room ? 1.22 : 1);
  const halfH = viewport.height / (2 * viewport.tileSize) * 1.08;
  const visible = (x, y, margin = 1.5) => Math.abs(x + 0.5 - camera.x) <= halfW + margin &&
    Math.abs(y + 0.5 - camera.y) <= halfH + margin;
  const sprites = [];
  if (!room) {
    for (const obj of world.objects) {
      if (!visible(obj.x, obj.y)) continue;
      const icon = getItem(obj.itemId)?.icon;
      sprites.push({ ...obj, kind: obj.type === 'fruitTree' ? 'tree' : obj.type,
        shiny:obj.kind === 'glow', variant:icon?.shape, icon });
    }
    for (const b of world.buildings) {
      const { x, y } = b.door;
      if (visible(x, y - 1, 4)) sprites.push({ kind: 'building', id: b.id, x, y: y - 1, level: state.house.level });
    }
  }
  for (const sprite of frame.sprites ?? []) if (visible(sprite.x, sprite.y)) sprites.push(sprite);
  sprites.push({ kind: 'player', x: player.x - 0.5, y: player.y - 0.5, look: player.look,
    facing: player.facing, walkPhase: frame.walkPhase, tool: frame.tool, action: frame.action });
  return { scene: room ? 'interior' : 'island', camera, map: room ? null : terrain(world),
    room: room ? {w:room.w,h:room.h,kind:room.kind,wallpaper:room.wallpaper,floor:room.floor} : null,
    decorate: Boolean(room && frame.decorate),
    sprites, curve: !room && state.settings.curve, season: season(now), weather: state.day.weather,
    light: room ? 1 : lightLevel(now), highlight: frame.highlight, bobber: frame.bobber,
    shadows: (frame.shadows ?? []).filter(s => visible(s.x, s.y)) };
}
