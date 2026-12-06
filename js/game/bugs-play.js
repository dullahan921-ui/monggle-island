import { chooseBugsForSpots, shouldFlee, netHits } from '../core/bugs.js';
import { rollBug } from '../core/creatures.js';
import { isWalkable, tileAt, TILE, waterPlaceAt } from '../core/world.js';
import { getItem } from '../core/items.js';
import { gain, wear } from '../core/actions.js';
import { recordCatch } from '../core/dex.js';
import { josa } from './text.js';

function insect(id, x, y) {
  const bug = getItem(id);
  return { kind:'bug', bug, ...bug.icon, x, y, startX:x, startY:y, phase:Math.random()*6,
    flying:['air','flower','none'].includes(bug.spot) };
}
export function spawnBugs(state, now, rng = Math.random, viewport) {
  const spots = [], { world, player } = state;
  const halfW = viewport ? viewport.width / viewport.tileSize / 2 : 7;
  const halfH = viewport ? viewport.height / viewport.tileSize / 2 : 7;
  const nearby = (x,y) => Math.abs(x+0.5-player.x) <= halfW && Math.abs(y+0.5-player.y) <= halfH;
  for (const {x,y,type} of world.objects) {
    if (!nearby(x,y)) continue;
    const spot = {tree:'tree',fruitTree:'tree',flower:'flower',weed:'weed'}[type];
    if (spot) spots.push({x,y,spot});
  }
  for (let y = Math.max(0,Math.floor(player.y-halfH)); y <= Math.min(world.h-1,player.y+halfH); y++) {
    for (let x = Math.max(0,Math.floor(player.x-halfW)); x <= Math.min(world.w-1,player.x+halfW); x++) {
      if (!nearby(x,y)) continue;
      const tile = tileAt(world,x,y);
      if (tile === TILE.GRASS && isWalkable(state,x,y)) spots.push({x,y,spot:'ground'},{x,y,spot:'air'});
      if (tile === TILE.SAND) spots.push({x,y,spot:'beach'});
      if (waterPlaceAt(world,x,y)) spots.push({x,y,spot:'water'});
    }
  }
  return chooseBugsForSpots(rng,now,state.day.weather,spots).map(b => insect(b.bugId,b.x,b.y));
}
function addEncounter(game, bug) {
  if (game.bugs.length >= 7) {
    const {x,y} = game.state.player;
    const farthest = game.bugs.reduce((a,b) =>
      Math.hypot(a.x+0.5-x,a.y+0.5-y) > Math.hypot(b.x+0.5-x,b.y+0.5-y) ? a : b);
    game.bugs.splice(game.bugs.indexOf(farthest),1);
  }
  game.bugs.push(bug);
}
export function fromRock(game,x,y) {
  const bug = rollBug(Math.random,game.now(),'rock',game.state.day.weather);
  if (bug) addEncounter(game,insect(bug.id,x,y));
}
export function releaseWasp(game, {x,y}) {
  const wasp = insect('bug_wasp',x,y);
  wasp.grace = 2;
  addEncounter(game,wasp);
}
export function updateBugs(game,dt,speed) {
  const { player } = game.state;
  game.bugs = game.bugs.filter(b => {
    const dx = player.x - 0.5 - b.x, dy = player.y - 0.5 - b.y, dist = Math.hypot(dx,dy);
    if (b.bug.id === 'bug_wasp') {
      b.grace -= dt;
      if (b.grace > 0) return true;
      if (dist < 0.4) {
        game.state.flags.stungUntil = game.now().getTime() + 3600000;
        game.ui.toast('얼굴이 부었어요. 한 시간 뒤에 가라앉아요.');
        return false;
      }
      b.x += dx / dist * dt * 2.2; b.y += dy / dist * dt * 2.2;
    } else {
      if (shouldFlee(b.bug,dist,speed)) return false;
      if (b.flying) {
        b.phase += dt;
        b.x = b.startX + 0.35 * Math.sin(b.phase);
        b.y = b.startY + 0.2 * Math.cos(b.phase * 2);
      }
    }
    return true;
  });
}
export function swing(game) {
  const { state } = game, {x,y,facing} = state.player;
  const hit = game.bugs.find(b => netHits({px:x-0.5,py:y-0.5,facing},{bx:b.x,by:b.y}));
  const events = wear(state,game.equippedSlot);
  if (!hit) { game.applyEvents([...events,{type:'sfx',name:'tool'}]); return; }
  game.bugs.splice(game.bugs.indexOf(hit),1);
  game.applyEvents([...events,...gain(state,hit.bug.id),...recordCatch(state,'bug',hit.bug.id).events,
    {type:'sfx',name:'catch',vibrateMs:50}]);
  return game.ui.showDialog({lines:[josa(hit.bug.name, '을/를') + ' 잡았다!']});
}
export function inNetRange(game) {
  const {x,y,facing} = game.state.player;
  return game.tool === 'net' && game.bugs.some(b => netHits({px:x-0.5,py:y-0.5,facing},{bx:b.x,by:b.y}));
}
