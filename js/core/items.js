// 아이템 등록부. 각 데이터 파일(js/data/*.js)이 목록을 내보내고, main.js(또는 테스트)가 registerItems로 등록한다.
// (Lead 기반 파일, DESIGN.md 8.2) 데이터 파일끼리 서로 import하지 않아도 되게 하려는 구조다.
export const CATEGORIES = [
  'fish', 'bug', 'fossil', 'material', 'fruit', 'tool', 'furniture',
  'wallpaper', 'floor', 'flower', 'seed', 'shell', 'recipe', 'misc',
];

const DEFAULT_STACK = {
  fish: 1, bug: 1, fossil: 1, tool: 1, furniture: 1, wallpaper: 1, floor: 1, recipe: 1,
  material: 30, fruit: 10, flower: 10, seed: 10, shell: 10, misc: 10,
};

const registry = new Map();

// item: { id, name, category, sell, buy?, stack?, durability?, toolType?, size?, icon?, ... }
export function registerItems(list) {
  for (const item of list) {
    if (!item || typeof item.id !== 'string' || !item.id) throw new Error('item.id 없음');
    if (typeof item.name !== 'string' || !item.name) throw new Error(`이름 없음: ${item.id}`);
    if (!CATEGORIES.includes(item.category)) throw new Error(`알 수 없는 분류 ${item.category}: ${item.id}`);
    if (registry.has(item.id) && registry.get(item.id) !== item) throw new Error(`아이디 중복: ${item.id}`);
    registry.set(item.id, item);
  }
}

export function getItem(id) {
  return registry.get(id);
}

export function requireItem(id) {
  const it = registry.get(id);
  if (!it) throw new Error(`등록되지 않은 아이템: ${id}`);
  return it;
}

export function allItems(filter = () => true) {
  return [...registry.values()].filter(filter);
}

export function stackLimit(id) {
  const it = requireItem(id);
  return it.stack ?? DEFAULT_STACK[it.category] ?? 1;
}

// 테스트용
export function clearRegistry() {
  registry.clear();
}
