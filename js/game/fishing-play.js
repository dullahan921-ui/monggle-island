import { startFishing, updateFishing, pressFishing, rollSize } from '../core/fishing.js';
import { frontTile, waterPlaceAt } from '../core/world.js';
import { gain, wear } from '../core/actions.js';
import { recordCatch } from '../core/dex.js';
import { josa } from './text.js';

export function cast(game) {
  const { state, shadows } = game;
  const p = state.player, origin = { x:Math.floor(p.x), y:Math.floor(p.y) };
  let cell = origin, closest, distance = Infinity, landing;
  for (let i = 1; i <= 4; i++) {
    cell = frontTile(cell.x, cell.y, p.facing);
    const water = waterPlaceAt(state.world, cell.x, cell.y);
    if (!water) break;
    if (i === 1) continue;
    landing = landing ?? cell;
    for (const shadow of shadows) {
      const d = Math.hypot(shadow.x - cell.x, shadow.y - cell.y);
      if (d > 1.5 || d >= distance || water !== shadow.place) continue;
      const mid = waterPlaceAt(state.world, Math.round((shadow.x+cell.x)/2), Math.round((shadow.y+cell.y)/2));
      if (mid !== water) continue;
      closest = shadow; distance = d; landing = cell;
    }
  }
  if (!landing) return game.ui.toast('물가에서 물 쪽을 바라봐 주세요.');
  game.audio.sfx('tool');
  game.fishing = { bobber: { ...landing, state:'idle' }, shadow:closest, slot:game.equippedSlot,
    session: closest ? startFishing({ fish:closest.fish, rng:Math.random }) : null };
  if (!closest) game.ui.toast('그림자가 가까운 곳을 노려요. A로 찌를 거둘 수 있어요.');
}

export function updateCast(game, dt) {
  const cast = game.fishing;
  if (!cast?.session) return;
  const { shadow, bobber, session } = cast;
  const amount = Math.min(1, dt * 4);
  const x = shadow.x + (bobber.x - shadow.x) * amount, y = shadow.y + (bobber.y - shadow.y) * amount;
  if (waterPlaceAt(game.state.world, Math.round(x), Math.round(y)) === shadow.place) Object.assign(shadow, {x,y});
  bobber.state = updateFishing(session, dt * 1000);
  if (session.events.length) game.applyEvents(session.events.splice(0));
  if (session.phase === 'escaped') reel(game);
}
export async function reel(game) {
  const cast = game.fishing;
  if (!cast) return;
  game.fishing = null;
  if (!cast.session) {
    game.audio.sfx('tool');
    return;
  }
  game.shadows = game.shadows.filter(s => s !== cast.shadow);
  const result = pressFishing(cast.session);
  if (result !== 'caught') {
    game.audio.sfx('error');
    game.ui.toast(result === 'late' ? '물고기가 달아났어요…' : '조금 일렀어요… 물고기가 달아났어요.');
    return;
  }
  const { fish } = cast.session, size = rollSize(fish, Math.random);
  const events = [...wear(game.state, cast.slot), ...gain(game.state, fish.id),
    ...recordCatch(game.state, 'fish', fish.id, size).events, {type:'sfx',name:'catch',vibrateMs:60}];
  game.applyEvents(events);
  game.tutorialEvent('catchFish');
  await game.ui.showDialog({lines:[josa(fish.name, '을/를') + ' 잡았다! (' + size + ' cm)']});
}
