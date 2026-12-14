import { converse } from './villagers-play.js';
import { cast, reel } from './fishing-play.js';
import { swing, inNetRange, fromRock } from './bugs-play.js';
import { findTarget } from './player.js';
import { interior, changeScene, settleInRoom } from './scenes.js';
import { advanceTutorial } from './tutorial.js';
import { createNewGame } from '../core/state.js';
import { advanceDay } from '../core/daily.js';
import { makeDailyRequest } from '../core/villagers.js';
import { frontTile, objectAt } from '../core/world.js';
import { getItem } from '../core/items.js';
import * as gather from '../core/gather.js';
import { drop, fail, success } from '../core/actions.js';
import { removeAt } from '../core/inventory.js';
import { josa } from './text.js';

const toolHint = { rod:'fish', net:'net', shovel:'dig', axe:'chop', can:'water' };
const pickable = new Set(['shell','weed','branch','item','bottle','flower']);

export function targetFor(game, layout = interior(game.state)) {
  const { world, player } = game.state;
  return findTarget(player, (x, y, underfoot) => {
    const actor = game.actors?.find(a => Math.round(a.x) === x && Math.round(a.y) === y);
    if (actor) return actor;
    if (layout) return layout.fixtures.find(f => f.x === x && f.y === y);
    const building = world.buildings.find(b => b.door.x === x && b.door.y === y);
    if (building) return { x, y, action:'door', hint:'door', scene:building.scene };
    const obj = world.objects.find(o => o.x === x && o.y === y && o.type === 'item') ?? objectAt(world, x, y);
    if (!obj || (underfoot && !pickable.has(obj.type))) return null;
    let action;
    if (['tree','fruitTree'].includes(obj.type)) action = {axe:'chop',shovel:'dig'}[game.tool] ?? 'shake';
    else if (obj.type === 'rock' && ['axe','shovel'].includes(game.tool)) action = 'rock';
    else if (obj.type === 'flower' && game.tool === 'can') action = 'water';
    else if (['stump','flower','sapling','hole','digSpot'].includes(obj.type) && game.tool === 'shovel')
      action = obj.type === 'hole' ? 'fill' : 'dig';
    else if (pickable.has(obj.type)) action = 'pick';
    return action ? { x, y, action, hint: {rock:'chop',fill:'dig'}[action] ?? action } : null;
  });
}

export function applyEvents(game, events) {
  for (const e of events) {
    const name = getItem(e.id)?.name ?? e.id;
    let sound, message;
    switch (e.type) {
      case 'msg': message = e.text; break;
      case 'gain': message = name + ' ×' + e.qty; sound = 'pick'; break;
      case 'drop': message = josa(name, '이/가') + ' 땅에 놓였어요.'; break;
      case 'broke': message = josa(name, '이/가') + ' 부서졌어요.'; sound = 'tool'; break;
      case 'coins': message = '도토리 ' + (e.delta > 0 ? '+' : '') + e.delta; sound = 'coin'; break;
      case 'stamp': message = e.delta ? '별도장 +' + e.delta : '별도장 목표 달성!'; sound = 'fanfare'; break;
      case 'full': message = '가방이 가득 찼어요.'; sound = 'error'; break;
      case 'wasp': game.releaseWasp?.(e); message = '말벌이다! 그물을 준비해요.'; break;
      case 'sfx': sound = e.name; break;
    }
    if (message) game.ui.toast(message);
    if (sound) game.audio.sfx(sound);
    if (e.vibrateMs && game.state.settings.vibrate) globalThis.navigator?.vibrate?.(e.vibrateMs);
  }
  game.refresh();
}
export function dropFromBag(game, idx) {
  const { state } = game;
  const slot = state.player.inventory[idx];
  if (!slot || state.player.scene !== 'island') return fail('섬의 바깥에서 내려놓을 수 있어요.');
  const { id, durability } = slot;
  removeAt(state.player.inventory, idx);
  const event = drop(state, id, 1);
  if (durability !== undefined) state.world.objects.at(-1).durability = durability;
  return success([event]);
}

export function actionHint(game, target) {
  if (game.fishing) return '당기기';
  if (inNetRange(game)) return 'net';
  return target?.hint ?? (game.state.player.scene === 'island' ? toolHint[game.tool] : null);
}

export async function performAction(game, target = targetFor(game)) {
  const { state, equippedSlot: idx } = game;
  const p = state.player;
  if (game.fishing) return reel(game);
  if (p.scene === 'island' && inNetRange(game)) return swing(game);
  const { x, y } = target ?? frontTile(p.x, p.y, p.facing);
  const action = target?.action ?? (p.scene === 'island' ? toolHint[game.tool] : null);
  const handlers = { shake:gather.shakeTree, chop:gather.chopTree, rock:gather.hitRock, pick:gather.pickUp,
    dig:gather.dig, fill:gather.fillHole, water:gather.water };
  if (action === 'talk' || action === 'npc') return converse(game, target);
  if (action === 'door' || action === 'exit') return changeScene(game, target.scene ?? 'island');
  if (['craft','storage','shop','office','museum'].includes(action)) return game.openScreen(action);
  if (action === 'exhibit' || action === 'furniture') {
    const item = getItem(target.itemId);
    return game.ui.showDialog({ lines:[item.name, ...(item.desc ? [item.desc] : [])] });
  }
  if (action === 'pick') {
    const tool = state.world.objects.find(o => o.type === 'item' && o.x === x && o.y === y);
    if (tool?.durability !== undefined) {
      const empty = p.inventory.indexOf(null);
      if (empty < 0) return game.applyEvents([{type:'full'}]);
      p.inventory[empty] = {id:tool.itemId,durability:tool.durability,qty:1};
      state.world.objects.splice(state.world.objects.indexOf(tool),1);
      return game.applyEvents([{type:'gain',id:tool.itemId,qty:1}]);
    }
  }
  if (action === 'net') return swing(game);
  if (action === 'fish') return cast(game);
  if (handlers[action]) {
    const result = action === 'shake' ? gather.shakeTree(state, x, y) : handlers[action](state, x, y, idx);
    if (result.ok) game.audio.sfx(action === 'pick' ? 'pick' : 'tool');
    if (result.ok && action === 'shake') game.tutorialEvent('shake');
    if (result.ok && action === 'rock') fromRock(game,x,y);
    game.applyEvents(result.events);
    return result;
  }
}

// DOM-free progress rules shared by createGame and the flow tests.
export function newIsland({ seed, name, look, now }) {
  const state = createNewGame({ seed, name, look, now });
  state.player.x += 0.5;
  state.player.y += 0.5;
  state.player.facing = 'up';
  return state;
}

export function prepareState(state) {
  if (!state.house.rooms[state.player.roomIndex]) state.player.roomIndex = 0;
  settleInRoom(state);
  return state;
}

// Daily processing for the given game time. Returns the number of days processed.
export function runClock(state, date) {
  const days = advanceDay(state, date);
  makeDailyRequest(state, date);
  return days;
}

export function shouldShowIntro(state) {
  const flags = state?.flags;
  if (!flags) return false;
  if (flags.introSeen) return false;
  return (flags.tutorial ?? 0) === 0;
}

// game needs: state, ui.toast, audio.sfx, refresh, save, screens.name
export function bindProgress(game) {
  game.tutorialEvent = action => {
    const before = game.state.flags.tutorial;
    const events = advanceTutorial(game.state, action);
    if (before !== game.state.flags.tutorial) { applyEvents(game, events); game.save(); }
  };
  game.applyEvents = events => {
    applyEvents(game, events);
    game.scheduleSave?.();
    if (game.screens?.name === 'craft' && events.some(e => e.type === 'gain' && e.id === 'tool_rod_weak'))
      game.tutorialEvent('craftRod');
  };
  game.arrive = () => {
    const showIntro = shouldShowIntro(game.state);
    if (game.state.flags.tutorial === 0) {
      game.ui.toast('몽글섬에 도착했어요!');
      game.tutorialEvent('arrive');
    }
    if (showIntro) {
      game.screens?.openScreen?.('tutorial', { intro: true });
    }
  };
  return game;
}
