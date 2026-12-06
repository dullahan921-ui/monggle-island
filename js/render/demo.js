// 몽글섬 그리기·입력·UI·소리 종합 데모 (DESIGN 8.5, T-013)
// 가짜 뷰 모델(30×24 작은 섬)에서 조이스틱/키보드 이동, 모든 스프라이트·아이콘·계절·시간대·날씨·실내·UI·소리를 시험한다.

import { createRenderer } from './renderer.js';
import { SUPPORTED_SHAPES } from './icons.js';
import { WALLPAPER_IDS, FLOOR_IDS, TILE } from './tiles.js';
import { VILLAGER_SPECIES, NPC_SPECIES, FLOWER_SPECIES } from './sprites.js';
import { createControls } from '../input/controls.js';
import { createUI } from '../ui/kit.js';
import { sfx, setMusic, setEnabled, unlock } from '../audio/audio.js';

const canvas = document.getElementById('game');
const uiRoot = document.getElementById('ui');

const renderer = createRenderer(canvas);
const controls = createControls(uiRoot);
const ui = createUI(uiRoot);

// 30×24 작은 데모 섬 생성
const MAP_W = 30;
const MAP_H = 24;
const tiles = new Uint8Array(MAP_W * MAP_H);

function setTile(x, y, code) {
  if (x >= 0 && y >= 0 && x < MAP_W && y < MAP_H) tiles[y * MAP_W + x] = code;
}

for (let y = 0; y < MAP_H; y++) {
  for (let x = 0; x < MAP_W; x++) {
    const edge = Math.min(x, y, MAP_W - 1 - x, MAP_H - 1 - y);
    if (edge <= 2) setTile(x, y, TILE.SEA);
    else if (edge <= 4 || (y >= MAP_H - 6 && edge >= 3)) setTile(x, y, TILE.SAND);
    else setTile(x, y, TILE.GRASS);
  }
}
// 바닷가 바위 몇 개
setTile(2, 6, TILE.ROCKSHORE);
setTile(2, 7, TILE.ROCKSHORE);
setTile(27, 8, TILE.ROCKSHORE);
setTile(27, 9, TILE.ROCKSHORE);

// 강 1줄기 (북→남) + 다리 2개
for (let y = 3; y < MAP_H - 2; y++) {
  const rx = 20 + Math.round(Math.sin(y * 0.35) * 1.4);
  setTile(rx, y, TILE.RIVER);
  setTile(rx + 1, y, TILE.RIVER);
}
for (const by of [9, 15]) {
  for (let x = 18; x <= 23; x++) {
    if (tiles[by * MAP_W + x] === TILE.RIVER) setTile(x, by, TILE.BRIDGE);
  }
}

// 연못 1개
for (let y = 14; y <= 16; y++) {
  for (let x = 6; x <= 8; x++) setTile(x, y, TILE.POND);
}

// 중앙 광장 + 길
for (let y = 10; y <= 13; y++) {
  for (let x = 11; x <= 16; x++) setTile(x, y, TILE.PLAZA);
}
for (let x = 8; x <= 24; x++) {
  if (tiles[9 * MAP_W + x] === TILE.GRASS) setTile(x, 9, TILE.PATH);
}
for (let y = 8; y <= 17; y++) {
  if (tiles[y * MAP_W + 13] === TILE.GRASS) setTile(13, y, TILE.PATH);
}

const demoMap = {
  w: MAP_W,
  h: MAP_H,
  tileAt(x, y) {
    if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return TILE.SEA;
    return tiles[y * MAP_W + x];
  },
};

// 데모 상태
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const SEASON_KO = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' };
const TIMES = [
  { key: 'dawn', label: '새벽', time: '06:30', light: 0.68 },
  { key: 'day', label: '낮', time: '13:20', light: 1.0 },
  { key: 'evening', label: '저녁', time: '18:10', light: 0.72 },
  { key: 'night', label: '밤', time: '22:40', light: 0.35 },
];
const WEATHERS = ['sunny', 'cloudy', 'rain', 'snow'];
const WEATHER_KO = { sunny: '맑음', cloudy: '흐림', rain: '비', snow: '눈' };

const state = {
  scene: 'island', // 'island' | 'interior'
  seasonIdx: 0,
  timeIdx: 1,
  weatherIdx: 0,
  curve: true,
  soundOn: true,
  leftHanded: false,
  houseLevel: 2,
  wallIdx: 0,
  floorIdx: 0,
  coins: 12500,
  stamps: 1850,
  player: {
    x: 13.5,
    y: 12.2,
    facing: 'down',
    walkPhase: 0,
    tool: 'net',
    action: null,
    actionTimer: 0,
    look: { hair: 0, outfit: 0, skin: 0 },
  },
  homePlayer: { x: 2.5, y: 3.5 },
  bobberState: 'idle',
};

// 도구 고리 등록
const DEMO_TOOLS = [
  { id: 'tool_net', toolType: 'net', name: '잠자리채', shortName: '그물', icon: { shape: 'tool_net' }, equipped: true },
  { id: 'tool_rod', toolType: 'rod', name: '낚싯대', shortName: '낚시', icon: { shape: 'tool_rod' }, equipped: false },
  { id: 'tool_shovel', toolType: 'shovel', name: '삽', shortName: '삽', icon: { shape: 'tool_shovel' }, equipped: false },
  { id: 'tool_axe', toolType: 'axe', name: '도끼', shortName: '도끼', icon: { shape: 'tool_axe' }, equipped: false },
  { id: 'tool_can', toolType: 'can', name: '물뿌리개', shortName: '물통', icon: { shape: 'tool_can' }, equipped: false },
];
controls.setToolRing(DEMO_TOOLS);

// 고정 섬 스프라이트(모든 스프라이트 종류 포함!)
const VILLAGER_NAMES = ['보리', '뭉치', '나비', '꽥순', '도토', '바둑', '얼음', '구름'];
const VILLAGER_IDS = ['bori', 'mungchi', 'nabi', 'ggwaksun', 'doto', 'baduk', 'eoreum', 'gureum'];
const NPC_NAMES = ['밤송이', '물결', '느릿'];

function buildIslandSprites(timeMs) {
  const season = SEASONS[state.seasonIdx];
  const list = [];

  // 플레이어
  list.push({
    kind: 'player',
    x: state.player.x,
    y: state.player.y,
    look: state.player.look,
    facing: state.player.facing,
    walkPhase: state.player.walkPhase,
    tool: state.player.tool,
    action: state.player.action,
  });

  // 건물들 (사무소, 상점, 박물관, 플레이어 집, 주민 집 샘플)
  list.push({ kind: 'building', id: 'office', x: 13.5, y: 8.2 });
  list.push({ kind: 'building', id: 'shop', x: 8.5, y: 8.2 });
  list.push({ kind: 'building', id: 'museum', x: 18.0, y: 8.2 });
  list.push({ kind: 'building', id: 'home', level: state.houseLevel, x: 9.0, y: 12.2 });
  list.push({ kind: 'building', id: 'house_bori', x: 24.5, y: 8.2 });
  list.push({ kind: 'building', id: 'house_gureum', x: 24.5, y: 13.5 });

  // 주민 8종 모두 배치
  const vCoords = [
    [11.5, 11.2], [15.5, 11.2], [11.5, 13.2], [15.5, 13.2],
    [16.8, 15.0], [23.0, 10.5], [23.0, 15.2], [10.0, 15.2],
  ];
  VILLAGER_SPECIES.forEach((sp, i) => {
    const [vx, vy] = vCoords[i];
    list.push({
      kind: 'villager',
      species: sp,
      name: VILLAGER_NAMES[i],
      id: VILLAGER_IDS[i],
      x: vx,
      y: vy,
      facing: 'down',
      walkPhase: i === 0 ? timeMs * 0.005 : 0,
      sleeping: i === 7,
      emote: i === 0 ? 'heart' : i === 3 ? 'note' : null,
    });
  });

  // NPC 3종 배치 (고슴도치, 수달, 거북이)
  list.push({ kind: 'npc', species: 'hedgehog', name: '밤송이', x: 8.5, y: 9.4 });
  list.push({ kind: 'npc', species: 'otter', name: '물결', x: 13.5, y: 9.4, emote: '!' });
  list.push({ kind: 'npc', species: 'turtle', name: '느릿', x: 18.0, y: 9.4 });

  // 나무(계절·과일 4종·벚꽃·성장단계), 묘목, 그루터기
  list.push({ kind: 'tree', x: 6, y: 7, season, fruit: 'apple', fruitCount: 3 });
  list.push({ kind: 'tree', x: 6, y: 11, season, fruit: 'orange', fruitCount: 3 });
  list.push({ kind: 'tree', x: 17, y: 12, season, fruit: 'pear', fruitCount: 2 });
  list.push({ kind: 'tree', x: 25, y: 11, season, fruit: 'peach', fruitCount: 3 });
  list.push({ kind: 'tree', x: 11, y: 6, season, blossom: true });
  list.push({ kind: 'tree', x: 16, y: 6, season, stage: 2 });
  list.push({ kind: 'sapling', x: 12, y: 15 });
  list.push({ kind: 'stump', x: 14, y: 15 });

  // 바위(일반 + 도토리 바위), 잡초, 화석 자리(일반 + 반짝임), 구멍
  list.push({ kind: 'rock', x: 7, y: 13, money: false });
  list.push({ kind: 'rock', x: 24, y: 16, money: true });
  list.push({ kind: 'weed', x: 10, y: 16, season });
  list.push({ kind: 'weed', x: 15, y: 16, season });
  list.push({ kind: 'digSpot', x: 12, y: 16 });
  list.push({ kind: 'digSpot', x: 13, y: 16, shiny: true });
  list.push({ kind: 'hole', x: 14, y: 16 });

  // 꽃 6종 × 다양한 색
  const flowerColors = ['red', 'pink', 'yellow', 'white', 'purple', 'orange'];
  FLOWER_SPECIES.forEach((fsp, i) => {
    list.push({
      kind: 'flower',
      species: fsp,
      color: flowerColors[i],
      watered: i % 2 === 0,
      stage: 2,
      x: 10 + i,
      y: 14,
    });
  });

  // 해변 조개 3종 & 유리병 & 떨어진 아이템
  list.push({ kind: 'shell', variant: 0, x: 9, y: 19 });
  list.push({ kind: 'shell', variant: 1, x: 12, y: 19 });
  list.push({ kind: 'shell', variant: 2, x: 15, y: 19 });
  list.push({ kind: 'bottle', x: 17, y: 19 });
  list.push({ kind: 'item', itemId: 'fruit_apple', x: 11, y: 12 });
  list.push({ kind: 'item', itemId: 'money_bag', x: 16, y: 12 });

  // 곤충 (공중 나비·잠자리, 땅 무당벌레)
  list.push({
    kind: 'bug',
    shape: 'bug_butterfly',
    color: '#f5b857',
    color2: '#eb7a6b',
    flying: true,
    x: 12.5 + Math.cos(timeMs * 0.0014) * 1.4,
    y: 13.8 + Math.sin(timeMs * 0.002) * 0.6,
  });
  list.push({
    kind: 'bug',
    shape: 'bug_dragonfly',
    color: '#e85d56',
    color2: '#a84437',
    flying: true,
    x: 18.8 + Math.sin(timeMs * 0.0022) * 0.8,
    y: 13.5 + Math.cos(timeMs * 0.0018) * 1.2,
  });
  list.push({ kind: 'bug', shape: 'bug_ladybug', flying: false, x: 10.2, y: 14.2 });

  // 가로등, 표지판, 울타리, 벤치, 야외 가구
  list.push({ kind: 'lamp', x: 10.5, y: 9.8 });
  list.push({ kind: 'lamp', x: 16.5, y: 9.8 });
  list.push({ kind: 'lamp', x: 13.5, y: 17.2 });
  list.push({ kind: 'sign', x: 14.8, y: 9.8 });
  list.push({ kind: 'bench', x: 13.5, y: 10.6 });
  list.push({ kind: 'fence', x: 7, y: 10 });
  list.push({ kind: 'fence', x: 8, y: 10 });
  list.push({ kind: 'furniture', itemId: 'furn_table', x: 15.5, y: 17 });

  return list;
}

function buildInteriorSprites() {
  return [
    { kind: 'furniture', itemId: 'furn_rug', x: 2.5, y: 2.6, size: [2, 1] },
    { kind: 'furniture', itemId: 'furn_bed', x: 0.7, y: 0.8, size: [2, 1] },
    { kind: 'furniture', itemId: 'furn_shelf', x: 2.8, y: 0.4 },
    { kind: 'furniture', itemId: 'furn_lamp', x: 4.8, y: 0.6 },
    { kind: 'furniture', itemId: 'furn_sofa', x: 4.5, y: 2.4, size: [2, 1] },
    { kind: 'furniture', itemId: 'furn_table', x: 2.5, y: 2.6 },
    { kind: 'furniture', itemId: 'furn_chair', x: 1.4, y: 2.6, rot: 2 },
    { kind: 'furniture', itemId: 'furn_plant', x: 0.4, y: 4.5 },
    { kind: 'furniture', itemId: 'furn_tv', x: 4.8, y: 4.4 },
    { kind: 'furniture', itemId: 'furn_stove', x: 0.4, y: 2.4 },
    { kind: 'furniture', itemId: 'furn_frame', x: 1.5, y: -0.9, wall: true },
    { kind: 'furniture', itemId: 'furn_clock', x: 3.8, y: -0.9, wall: true },
    {
      kind: 'player',
      x: state.homePlayer.x,
      y: state.homePlayer.y,
      look: state.player.look,
      facing: state.player.facing,
      walkPhase: state.player.walkPhase,
      tool: null,
      action: state.player.action,
    },
  ];
}

// 아이콘 63종 전체 보기 패널
function openIconsPanel() {
  sfx('menu');
  const slots = SUPPORTED_SHAPES.map((shape) => ({
    id: shape,
    name: shape,
    icon: { shape },
  }));
  const grid = ui.itemGrid(slots, {
    onTap: (slot) => {
      sfx('pick');
      ui.toast(`아이콘: ${slot.name}`);
    },
  });
  ui.openPanel({ title: `아이콘 전체 (${SUPPORTED_SHAPES.length}종)`, content: grid });
}

// 데모 설정·시험 메뉴 패널
function openDemoMenu() {
  sfx('menu');
  const box = document.createElement('div');
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.gap = '10px';

  const addRow = (label, onClick) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mg-btn';
    btn.textContent = label;
    btn.addEventListener('click', onClick);
    box.appendChild(btn);
  };

  addRow(`집 단계 바꾸기 (현재 ${state.houseLevel}단계)`, () => {
    state.houseLevel = (state.houseLevel + 1) % 5;
    sfx('fanfare');
    ui.toast(`집 단계: ${state.houseLevel}단계`);
    panel.close();
  });

  addRow('플레이어 외형(머리·옷 색) 바꾸기', () => {
    state.player.look.hair = (state.player.look.hair + 1) % 4;
    state.player.look.outfit = (state.player.look.outfit + 1) % 4;
    sfx('pick');
    ui.toast('외형 색을 바꿨어요!');
  });

  addRow('확인 창 (confirm) 시험', async () => {
    panel.close();
    const ok = await ui.confirm('도토리 500개로 도구를 살까요?');
    sfx(ok ? 'coin' : 'menu');
    ui.toast(ok ? '확인을 눌렀어요!' : '취소했어요.');
  });

  addRow('이름 입력 (promptText) 시험', async () => {
    panel.close();
    const name = await ui.promptText('섬에서 쓸 이름을 적어 주세요 (1~8자)', {
      placeholder: '예: 민수',
      defaultValue: '몽글이',
      maxLength: 8,
    });
    if (name !== null) {
      sfx('fanfare');
      ui.toast(`환영해요, ${name || '이웃'}님!`);
    }
  });

  addRow('모든 효과음 차례로 듣기', () => {
    unlock();
    const names = ['step', 'pick', 'tool', 'nibble', 'bite', 'catch', 'fanfare', 'menu', 'coin', 'error', 'door'];
    names.forEach((n, i) => setTimeout(() => sfx(n), i * 240));
    ui.toast('효과음 11종 재생 중');
  });

  const panel = ui.openPanel({ title: '몽글섬 데모 메뉴', content: box });
}

// 데모 상단 칩 바
const demoBar = document.createElement('div');
demoBar.className = 'mg-demo-bar';
uiRoot.appendChild(demoBar);

function addChip(text, onClick) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'mg-demo-chip';
  btn.textContent = text;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    unlock();
    onClick(btn);
  });
  demoBar.appendChild(btn);
  return btn;
}

const seasonChip = addChip('계절: 봄', (btn) => {
  state.seasonIdx = (state.seasonIdx + 1) % SEASONS.length;
  const s = SEASONS[state.seasonIdx];
  btn.textContent = `계절: ${SEASON_KO[s]}`;
  sfx('menu');
});

const timeChip = addChip('시간: 낮', (btn) => {
  state.timeIdx = (state.timeIdx + 1) % TIMES.length;
  const t = TIMES[state.timeIdx];
  btn.textContent = `시간: ${t.label}`;
  setMusic(t.key);
  updateHud();
  sfx('menu');
});

const weatherChip = addChip('날씨: 맑음', (btn) => {
  state.weatherIdx = (state.weatherIdx + 1) % WEATHERS.length;
  const w = WEATHERS[state.weatherIdx];
  btn.textContent = `날씨: ${WEATHER_KO[w]}`;
  updateHud();
  sfx('menu');
});

const curveChip = addChip('휘어짐: ON', (btn) => {
  state.curve = !state.curve;
  btn.textContent = `휘어짐: ${state.curve ? 'ON' : 'OFF'}`;
  btn.classList.toggle('active', state.curve);
  sfx('menu');
});
curveChip.classList.add('active');

const sceneChip = addChip('장소: 섬', async (btn) => {
  sfx('door');
  await ui.fade(() => {
    state.scene = state.scene === 'island' ? 'interior' : 'island';
    btn.textContent = `장소: ${state.scene === 'island' ? '섬' : '실내'}`;
    wallChip.style.display = state.scene === 'interior' ? '' : 'none';
    floorChip.style.display = state.scene === 'interior' ? '' : 'none';
  }, 260);
});

const wallChip = addChip('벽지: 01', (btn) => {
  state.wallIdx = (state.wallIdx + 1) % WALLPAPER_IDS.length;
  btn.textContent = `벽지: ${String(state.wallIdx + 1).padStart(2, '0')}`;
  sfx('pick');
});
wallChip.style.display = 'none';

const floorChip = addChip('바닥: 01', (btn) => {
  state.floorIdx = (state.floorIdx + 1) % FLOOR_IDS.length;
  btn.textContent = `바닥: ${String(state.floorIdx + 1).padStart(2, '0')}`;
  sfx('pick');
});
floorChip.style.display = 'none';

addChip('아이콘 63', () => openIconsPanel());

addChip('대화', async () => {
  sfx('menu');
  const choice = await ui.showDialog({
    speaker: '물결 (마을 사무소)',
    lines: [
      '몽글섬 데모에 잘 왔어! 조이스틱으로 섬 곳곳을 걸어 다녀 봐.',
      '지금 보고 있는 계절과 날씨, 실내 벽지까지 모두 바꿀 수 있어. 어떤 게 궁금해?',
    ],
    choices: ['도토리 100개 받기', '낚시 찌 흔들기', '괜찮아, 둘러볼게'],
  });
  if (choice === 0) {
    state.coins += 100;
    updateHud();
    sfx('coin');
    ui.toast('도토리 +100!');
  } else if (choice === 1) {
    state.bobberState = state.bobberState === 'bite' ? 'idle' : 'bite';
    sfx('bite');
    ui.toast(state.bobberState === 'bite' ? '물고기가 덥석 물었어요!' : '찌가 잔잔해졌어요.');
  }
});

addChip('토스트', () => {
  sfx('catch');
  ui.toast('반짝이는 별도장을 얻었어요! ★');
});

const soundChip = addChip('소리: ON', (btn) => {
  state.soundOn = !state.soundOn;
  setEnabled({ sound: state.soundOn, music: state.soundOn });
  btn.textContent = `소리: ${state.soundOn ? 'ON' : 'OFF'}`;
  if (state.soundOn) setMusic(TIMES[state.timeIdx].key);
});

const handChip = addChip('오른손', (btn) => {
  state.leftHanded = !state.leftHanded;
  controls.setLeftHanded(state.leftHanded);
  btn.textContent = state.leftHanded ? '왼손' : '오른손';
  sfx('menu');
});

function updateHud() {
  const t = TIMES[state.timeIdx];
  ui.hud.update({
    time: t.time,
    dayLabel: '12/5 (토)',
    weather: WEATHERS[state.weatherIdx],
    coins: state.coins,
    stamps: state.stamps,
  });
}
updateHud();

// 컨트롤 이벤트
controls.on('toolSelect', (tool) => {
  unlock();
  state.player.tool = tool ? tool.toolType : null;
  DEMO_TOOLS.forEach((t) => { t.equipped = Boolean(tool && t.id === tool.id); });
  controls.setToolRing(DEMO_TOOLS);
  sfx('pick');
  ui.toast(tool ? `${tool.name} 장착!` : '맨손으로 바꿨어요.');
});

controls.on('menu', () => {
  unlock();
  openDemoMenu();
});

controls.on('a', async () => {
  unlock();
  if (ui.isBlocking()) return;
  if (state.scene === 'interior' && state.homePlayer.y > 4.7) {
    sfx('door');
    await ui.fade(() => {
      state.scene = 'island';
      sceneChip.textContent = '장소: 섬';
      wallChip.style.display = 'none';
      floorChip.style.display = 'none';
    }, 260);
    return;
  }
  if (state.scene === 'island') {
    if (Math.hypot(state.player.x - 9.0, state.player.y - 12.6) < 1.6) {
      sfx('door');
      await ui.fade(() => {
        state.scene = 'interior';
        sceneChip.textContent = '장소: 실내';
        wallChip.style.display = '';
        floorChip.style.display = '';
      }, 260);
      return;
    }
    if (Math.hypot(state.player.x - 13.5, state.player.y - 9.4) < 1.8) {
      sfx('menu');
      await ui.showDialog({
        speaker: '물결',
        lines: ['안녕! 오늘도 몽글섬 날씨가 참 좋지?', '상단 버튼으로 계절과 시간대, 63종 아이콘 표도 확인해 봐!'],
      });
      return;
    }
  }
  state.player.action = 'swing';
  state.player.actionTimer = 320;
  sfx('tool');
});

controls.on('b', () => unlock());

// 캔버스 탭으로 screenToTile 테스트
canvas.addEventListener('pointerdown', (e) => {
  if (ui.isBlocking()) return;
  unlock();
  const rect = canvas.getBoundingClientRect();
  const hit = renderer.screenToTile(e.clientX - rect.left, e.clientY - rect.top, lastView);
  if (hit) {
    lastHighlight = { x: Math.floor(hit.x), y: Math.floor(hit.y) };
  }
});

let lastHighlight = { x: 13, y: 11 };
let lastView = null;
let lastTime = performance.now();
let stepAccum = 0;

window.addEventListener('resize', () => renderer.resize());

function tick(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // 이동 업데이트
  const { x: sx, y: sy, mag } = controls.stick;
  if (!ui.isBlocking() && mag > 0.05) {
    const sc = controls.speedClass();
    const speed = sc === 'run' ? 5.5 : sc === 'sneak' ? 1.6 : 3.2;
    const target = state.scene === 'island' ? state.player : state.homePlayer;
    const nx = target.x + sx * speed * dt;
    const ny = target.y + sy * speed * dt;

    if (state.scene === 'island') {
      const code = demoMap.tileAt(Math.floor(nx + 0.5), Math.floor(ny + 0.5));
      if (code !== TILE.SEA && code !== TILE.RIVER && code !== TILE.POND && code !== TILE.ROCKSHORE) {
        target.x = nx;
        target.y = ny;
      }
    } else {
      target.x = Math.max(0.2, Math.min(5.2, nx));
      target.y = Math.max(0.4, Math.min(5.2, ny));
    }

    if (Math.abs(sx) > Math.abs(sy)) state.player.facing = sx < 0 ? 'left' : 'right';
    else state.player.facing = sy < 0 ? 'up' : 'down';

    state.player.walkPhase += dt * (sc === 'run' ? 14 : sc === 'sneak' ? 5 : 9);
    stepAccum += dt * speed;
    if (stepAccum >= 1.35) {
      stepAccum = 0;
      sfx('step');
    }
  } else {
    state.player.walkPhase = 0;
  }

  if (state.player.actionTimer > 0) {
    state.player.actionTimer -= dt * 1000;
    if (state.player.actionTimer <= 0) state.player.action = null;
  }

  // 앞칸 상호작용 힌트 갱신
  if (state.scene === 'interior') {
    controls.setActionHint(state.homePlayer.y > 4.7 ? 'exit' : null);
  } else {
    const nearNpc = Math.hypot(state.player.x - 13.5, state.player.y - 9.4) < 1.8;
    const nearHome = Math.hypot(state.player.x - 9.0, state.player.y - 12.6) < 1.6;
    const toolHints = { net: 'net', rod: 'fish', shovel: 'dig', axe: 'chop', can: 'water' };
    controls.setActionHint(nearNpc ? 'talk' : nearHome ? 'door' : (toolHints[state.player.tool] || null));
  }

  const timeInfo = TIMES[state.timeIdx];
  if (state.scene === 'island') {
    lastView = {
      scene: 'island',
      camera: { x: state.player.x + 0.5, y: state.player.y + 0.5 },
      curve: state.curve,
      map: demoMap,
      sprites: buildIslandSprites(now),
      season: SEASONS[state.seasonIdx],
      light: timeInfo.light,
      weather: WEATHERS[state.weatherIdx],
      highlight: lastHighlight,
      bobber: { x: 20.5, y: 12.5, state: state.bobberState },
      shadows: [
        { x: 20.4, y: 11.2, size: 2 },
        { x: 21.1, y: 13.6, size: 4 },
        { x: 7.2, y: 15.2, size: 3 },
        { x: 14.0, y: 21.5, size: 6 },
      ],
    };
  } else {
    lastView = {
      scene: 'interior',
      camera: { x: 3.0, y: 2.3 },
      curve: false,
      room: {
        w: 6,
        h: 6,
        wallpaper: WALLPAPER_IDS[state.wallIdx],
        floor: FLOOR_IDS[state.floorIdx],
        kind: 'home',
      },
      sprites: buildInteriorSprites(),
      season: SEASONS[state.seasonIdx],
      light: timeInfo.light,
      weather: 'sunny',
      highlight: null,
      bobber: null,
      shadows: [],
    };
  }

  renderer.draw(lastView, now);
  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
