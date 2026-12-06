import { drawSprite } from '../render/sprites.js';
import { drawIcon } from '../render/icons.js';
import { fits } from './player.js';
import { getItem } from '../core/items.js';
import { furnitureAt } from './decorate.js';
import { isWalkable } from '../core/world.js';
import { isShopOpen } from '../core/economy.js';
import { villagerSchedule } from '../core/villagers.js';

export function drawSceneSprite(ctx, sprite, x, y, size, env) {
  if (sprite.kind !== 'exhibit') return drawSprite(ctx, sprite, x, y, size, env);
  const left = x - size * 0.52, top = y - size * 0.84;
  ctx.save();
  ctx.fillStyle = '#ae987f';
  ctx.fillRect(left, y - size * 0.12, size * 1.04, size * 0.27);
  if (sprite.gallery !== 'fossil') {
    ctx.fillStyle = sprite.gallery === 'fish' ? '#b1e5ee' : '#d5e7d0';
    ctx.fillRect(left, top, size * 1.04, size * 0.72);
  }
  drawIcon(ctx, sprite.icon, x-size*0.34, top+size*0.04, size*0.68);
  if (sprite.gallery !== 'fossil') {
    ctx.strokeStyle = '#81a6ac';
    ctx.lineWidth = Math.max(1, size*0.045);
    ctx.strokeRect(left,top,size*1.04,size*0.72);
  }
  ctx.restore();
}

function fixture(kind, x, y, action, hint, props = {}) {
  return { kind, x, y, action, hint, ...props };
}
export function interior(state) {
  const scene = state.player.scene;
  if (scene === 'island') return null;
  const kind = scene.split(':')[0];
  const layout = kind === 'home' ? state.house.rooms[state.player.roomIndex ?? 0] : null;
  const room = { w: 8, h: 7, ...layout, kind };
  const gallery = kind === 'museum' && state.player.gallery;
  const collection = gallery ? state.museum[gallery] ?? [] : [];
  if (gallery) { room.w = 11; room.h = Math.max(6, Math.ceil(collection.length / 5)*2+2); }
  const { w, h } = room;
  const fixtures = [fixture('sign', Math.floor(w / 2), h, 'exit', 'exit')];
  if (kind === 'home' || kind === 'office')
    fixtures.push(fixture('bench',kind === 'home' ? 0 : 1,kind === 'home' ? -1 : 1,'craft','craft'));
  if (kind === 'home') fixtures.push(fixture('furniture',w-1,-1,'storage','storage',{icon:{shape:'furn_box'}}));
  if (kind === 'villager') {
    for (const [id,x] of [['furn_birch_bed',1],['furn_tide_table',5]]) {
      const item = getItem(id);
      fixtures.push(fixture('furniture',x,1,'furniture','살펴보기',{itemId:id,icon:item.icon,size:item.size}));
    }
  }
  if (!gallery && ['shop', 'office', 'museum'].includes(scene)) fixtures.push(fixture('bench', 4, 2, scene, 'open'));
  if (scene === 'museum' && !gallery) {
    ['fish','bug','fossil'].forEach((key,i) => fixtures.push(fixture('sign',1+3*i,0,'door',
      ['물고기 전시실','곤충 전시실','화석 전시실'][i],{scene:'museum:'+key})));
  }
  if (gallery) {
    fixtures[0].scene = 'museum';
    collection.forEach((id,i) => {
      const x = 1+(i%5)*2, y = 1+Math.floor(i/5)*2, item = getItem(id);
      if (!item) return;
      fixtures.push(fixture('exhibit',x,y,'exhibit','관람',{gallery,icon:item.icon,itemId:id}));
    });
  }
  if (layout) for (const piece of layout.items) {
    const item = getItem(piece.id);
    fixtures.push(fixture('furniture',piece.x,piece.y,'furniture','살펴보기',
      { ...piece,itemId:piece.id,icon:item.icon,size:item.size,wall:item.wall,passable:item.wall }));
  }
  return { room, fixtures };
}
export function canStep(state, layout, x, y) {
  if (!layout) return isWalkable(state, x, y);
  if (furnitureAt(layout.room.items,x,y,true)) return false;
  return x >= 0 && y >= 0 && x < layout.room.w && y < layout.room.h &&
    !layout.fixtures.some(f => f.x === x && f.y === y && !f.passable);
}
// Furniture can be moved under the avatar while world input is paused.
export function settleInRoom(state) {
  const layout = interior(state);
  if (!layout) return;
  const p = state.player, walkable = (x,y) => canStep(state,layout,x,y);
  if (fits(p.x,p.y,walkable)) return;
  let nearest, distance = Infinity;
  for (let y=0;y<layout.room.h;y++) for (let x=0;x<layout.room.w;x++) {
    const d = Math.hypot(x+0.5-p.x,y+0.5-p.y);
    if (d<distance && walkable(x,y)) { nearest = {x:x+0.5,y:y+0.5}; distance=d; }
  }
  Object.assign(p,nearest ?? {x:Math.floor(layout.room.w/2)+0.5,y:layout.room.h-0.5,facing:'down'});
}

export async function changeScene(game, scene, { ignoreHours = false } = {}) {
  const { state } = game;
  if (!ignoreHours && scene === 'shop' && !isShopOpen(game.now())) return game.ui.toast('솔방울상회는 8시부터 22시까지 열어요.');
  if (!ignoreHours && scene.startsWith('villager:') && villagerSchedule(scene.slice(9), game.now()) === 'sleep')
    return game.ui.toast('자고 있는 것 같아요.');
  const from = state.player.scene;
  await game.ui.fade(() => {
    const p = state.player;
    p.scene = scene.startsWith('museum:') ? 'museum' : scene;
    p.gallery = scene.startsWith('museum:') ? scene.slice(7) : null;
    p.roomIndex = 0;
    const layout = interior(state);
    if (layout) {
      p.x = Math.floor(layout.room.w / 2) + 0.5;
      p.y = layout.room.h - 0.5;
      p.facing = 'up';
      settleInRoom(state);
    } else {
      const door = state.world.buildings.find(b => b.scene === from)?.door ?? { x:37, y:32 };
      p.x = door.x + 0.5;
      p.y = door.y + 0.5;
      p.facing = 'down';
    }
    game.actors = [];
    game.resetWildlife();
    game.view = null;
    if (scene === 'home') game.tutorialEvent('tent');
    game.audio.sfx('door');
    game.refresh();
    game.save();
  }, 150);
}
