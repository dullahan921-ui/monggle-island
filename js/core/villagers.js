import { gameDayKey, hour, inMonths, season, timeOfDay } from './clock.js';
import { countItem, removeAt, removeItem } from './inventory.js';
import { allItems, getItem } from './items.js';
import { pick, rngFor } from './rng.js';
import { DIALOGUE, formatDialogue } from '../data/dialogue.js';
import { VILLAGERS } from '../data/villagers.js';

const residents = new Map(VILLAGERS.map((villager) => [villager.id, villager]));
const friendshipTiers = [
  { min: 20, level: 'friend', reward: () => 'recipe_furn_flower_stand' },
  { min: 50, level: 'close', reward: () => 'furn_friendship_lamp' },
  { min: 80, level: 'best', reward: (id) => `furn_photo_${id}` },
];

export function friendshipLevel(f) {
  return friendshipTiers.findLast(({ min }) => f >= min)?.level ?? 'stranger';
}

function raiseFriendship(resident, id, amount) {
  const before = resident.friendship ?? 0;
  resident.friendship = Math.min(100, before + amount);
  return friendshipTiers
    .filter(({ min }) => before < min && resident.friendship >= min)
    .map(({ reward }) => ({ type: 'gain', id: reward(id), qty: 1 }));
}

export function villagerSchedule(id, now) {
  if (!residents.has(id)) return undefined;
  const h = hour(now);
  if (h < 6) return 'sleep';
  if (h < 7 || h >= 21) return 'home';
  return 'outside';
}

function context(state, villager, item) {
  return { name: state.player.name, villager: villager.name, item };
}

function requestToday(resident, day) {
  const request = resident.request;
  return request?.day === day && !request.completed ? request : null;
}

function canUseDay(state, day) {
  return !state.day?.processedKey || state.day.processedKey <= day;
}

function itemName(request) {
  return request.itemId ? getItem(request.itemId)?.name : '과일';
}

// 부탁 선택지는 순서대로 제출 시도(0), 나중에(1)다. UI에서 completeRequest를 호출한다.
export function talk(state, id, now, rng) {
  const villager = residents.get(id);
  const resident = state.villagers[id];
  if (!villager || !resident) return { lines: [], effects: [] };

  const dialogue = DIALOGUE[villager.personality];
  const vars = context(state, villager);
  if (villagerSchedule(id, now) === 'sleep') {
    return { lines: [formatDialogue(pick(rng, dialogue.sleep), vars)], effects: [] };
  }

  const day = gameDayKey(now);
  const effects = [];
  if (canUseDay(state, day) && (!resident.talkedDay || resident.talkedDay < day)) {
    resident.talkedDay = day;
    effects.push(...raiseFriendship(resident, id, 1));
  }

  const greeting = pick(rng, dialogue.greeting[timeOfDay(now)]);
  const request = requestToday(resident, day);
  if (request && canUseDay(state, day)) {
    return {
      lines: [formatDialogue(greeting, vars), formatDialogue(pick(rng, dialogue.request[request.kind]),
        { ...vars, item: itemName(request) })],
      choices: ['지금 들어주기', '나중에'],
      effects,
    };
  }

  const topics = [dialogue.season[season(now)], dialogue.friendship[friendshipLevel(resident.friendship)]];
  const weather = dialogue.weather[state.day?.weather];
  if (weather) topics.push(weather);
  return { lines: [greeting, pick(rng, pick(rng, topics))].map((line) => formatDialogue(line, vars)), effects };
}

export function actionDialogue(state, id, action, itemId, rng) {
  const villager = residents.get(id);
  const item = getItem(itemId);
  if (!villager || !item) return undefined;
  const lines = DIALOGUE[villager.personality].action[action];
  return Array.isArray(lines) ? formatDialogue(pick(rng, lines), context(state, villager, item.name)) : undefined;
}

function unavailable(message) {
  return { ok: false, events: [{ type: 'msg', text: message }] };
}

export function giveGift(state, id, slotIndex, now) {
  const villager = residents.get(id);
  const resident = state.villagers[id];
  if (!villager || !resident) return unavailable('주민을 찾을 수 없어요.');
  if (villagerSchedule(id, now) === 'sleep') return unavailable('자고 있는 것 같아요.');

  const day = gameDayKey(now);
  if (!canUseDay(state, day) || (resident.giftDay && resident.giftDay >= day)) {
    return unavailable('오늘은 선물을 더 줄 수 없어요.');
  }

  const inventory = state.player.inventory;
  const slot = Number.isInteger(slotIndex) && slotIndex >= 0 ? inventory[slotIndex] : null;
  const item = slot && getItem(slot.id);
  if (!item || !removeAt(inventory, slotIndex)) return unavailable('선물할 물건이 없어요.');

  let reaction = 'normal';
  if (item.category === 'tool' || item.id === 'mat_weed') reaction = 'disliked';
  else if (villager.likes.some((like) => like === item.category || item.tags?.includes(like))) reaction = 'liked';

  const base = reaction === 'disliked' || item.sell < 200 ? 1 : 2;
  resident.giftDay = day;
  const rng = rngFor(state.seed, 'gift', id, day, item.id);
  const line = pick(rng, DIALOGUE[villager.personality].gift[reaction]);
  const events = [
    { type: 'msg', text: formatDialogue(line, context(state, villager, item.name)) },
    ...raiseFriendship(resident, id, base + (reaction === 'liked' ? 2 : 0)),
  ];
  if (reaction !== 'disliked') events.push({ type: 'coins', delta: reaction === 'liked' ? 100 : 50 });
  return { ok: true, events };
}

function requestOptions(rng, day) {
  const month = Number(day.slice(5, 7));
  const fishIds = allItems((item) => item.category === 'fish' && (item.hours ?? 'all') === 'all'
    && (item.weather ?? 'any') === 'any' && inMonths(month, item.months ?? 'all'))
    .map(({ id }) => id).sort();

  const options = [];
  if (fishIds.length) options.push({ kind: 'fish', itemId: pick(rng, fishIds), qty: 1 });
  if (allItems((item) => item.category === 'fruit').length) options.push({ kind: 'fruit', qty: 3 });
  if (getItem('mat_wood')) options.push({ kind: 'wood', itemId: 'mat_wood', qty: 5 });
  return options;
}

// 당일 완료한 기록도 남겨 두어 같은 날 다른 부탁이 생기지 않게 한다.
export function makeDailyRequest(state, now) {
  const day = gameDayKey(now);
  if (!canUseDay(state, day)) return { ok: false, events: [] };

  const ids = VILLAGERS.map(({ id }) => id).filter((id) => state.villagers[id]);
  for (const id of ids) {
    const request = state.villagers[id].request;
    if (request?.day === day) return { ok: true, villagerId: id, request, events: [] };
    if (request?.day > day) return { ok: false, events: [] };
  }

  const rng = rngFor(state.seed, 'villager-request', day);
  const villagerId = pick(rng, ids);
  if (!villagerId) return { ok: false, events: [] };
  const option = pick(rng, requestOptions(rng, day));
  if (!option) return { ok: false, events: [] };

  const request = { ...option, day, completed: false };
  state.villagers[villagerId].request = request;
  return { ok: true, villagerId, request, events: [] };
}

function fulfillRequest(inventory, request) {
  if (request.kind === 'fish') return countItem(inventory, request.itemId) >= request.qty;
  if (request.kind === 'wood') return removeItem(inventory, request.itemId, request.qty);

  const fruit = inventory.filter((slot) => slot && getItem(slot.id)?.category === 'fruit');
  if (fruit.reduce((sum, slot) => sum + slot.qty, 0) < request.qty) return false;
  let left = request.qty;
  for (const id of new Set(fruit.map((slot) => slot.id))) {
    const qty = Math.min(left, countItem(inventory, id));
    removeItem(inventory, id, qty);
    left -= qty;
    if (left === 0) break;
  }
  return true;
}

const requestRewards = {
  fish: { type: 'gain', id: 'recipe_furn_shell_lamp', qty: 1 },
  fruit: { type: 'coins', delta: 350 },
  wood: { type: 'gain', id: 'furn_wooden_stool', qty: 1 },
};

export function completeRequest(state, id, now) {
  const villager = residents.get(id);
  const resident = state.villagers[id];
  if (!villager || !resident) return unavailable('주민을 찾을 수 없어요.');
  if (villagerSchedule(id, now) === 'sleep') return unavailable('자고 있는 것 같아요.');

  const day = gameDayKey(now);
  const request = requestToday(resident, day);
  if (!canUseDay(state, day) || !request || !Object.hasOwn(requestRewards, request.kind)) {
    return unavailable('오늘 들어줄 부탁이 없어요.');
  }
  if (!fulfillRequest(state.player.inventory, request)) return unavailable('부탁한 물건이 모자라요.');

  request.completed = true;
  return {
    ok: true,
    events: [
      { type: 'msg', text: `${villager.name}의 부탁을 들어줬어요.` },
      { ...requestRewards[request.kind] },
      ...raiseFriendship(resident, id, 3),
    ],
  };
}

export function wanderStep({ x, y }, rng, isWalkableFn) {
  const neighbors = [{ x, y: y - 1 }, { x: x + 1, y }, { x, y: y + 1 }, { x: x - 1, y }];
  return pick(rng, neighbors.filter((tile) => isWalkableFn(tile.x, tile.y))) ?? { x, y };
}
