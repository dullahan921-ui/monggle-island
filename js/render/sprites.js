// 2.5D 스프라이트 22종 (DESIGN 2, 5.1, 5.10, 6, 8.5)
// 모두 Canvas 2D 도형(원, 둥근 사각형, 곡선)으로 그린다. 외부 이미지 없음.

import { getItem } from '../core/items.js';
import { drawIcon } from './icons.js';
import { getPalette } from './tiles.js';
import { drawFishShadow } from './effects.js';

export const HAIR_COLORS = ['#5d4030', '#c87e3c', '#33363f', '#df808f'];
export const OUTFIT_COLORS = ['#69b865', '#6fb9e0', '#eb7a6b', '#f2be4b'];
export const SKIN_COLORS = ['#ffe1c4', '#f6c89f', '#dfa87c', '#c2845a'];

export const VILLAGER_SPECIES = [
  'rabbit', 'bear', 'cat', 'duck', 'squirrel', 'dog', 'penguin', 'sheep',
];

export const NPC_SPECIES = ['hedgehog', 'otter', 'turtle'];

export const FLOWER_SPECIES = ['tulip', 'rose', 'cosmos', 'lily', 'pansy', 'mum'];

const SPECIES_ALIAS = {
  토끼: 'rabbit',
  곰: 'bear',
  고양이: 'cat',
  오리: 'duck',
  다람쥐: 'squirrel',
  개: 'dog',
  펭귄: 'penguin',
  양: 'sheep',
  고슴도치: 'hedgehog',
  수달: 'otter',
  거북이: 'turtle',
};

const FLOWER_ALIAS = {
  튤립: 'tulip',
  장미: 'rose',
  코스모스: 'cosmos',
  백합: 'lily',
  팬지: 'pansy',
  국화: 'mum',
};

const FLOWER_COLORS = {
  red: '#e85d63',
  white: '#fffdf7',
  yellow: '#f9d84a',
  pink: '#f598b4',
  orange: '#f29446',
  purple: '#a67dd8',
  blue: '#6baee8',
  black: '#4c4654',
  빨강: '#e85d63',
  흰색: '#fffdf7',
  노랑: '#f9d84a',
  분홍: '#f598b4',
  주황: '#f29446',
  보라: '#a67dd8',
  파랑: '#6baee8',
};

const FRUIT_COLORS = {
  apple: '#eb655b',
  fruit_apple: '#eb655b',
  orange: '#f49a3e',
  fruit_orange: '#f49a3e',
  pear: '#b9d15e',
  fruit_pear: '#b9d15e',
  peach: '#f7a1b0',
  fruit_peach: '#f7a1b0',
  cherry: '#d9485b',
  fruit_cherry: '#d9485b',
};

const VILLAGER_HOUSE_THEMES = {
  bori: { roof: '#f094a4', wall: '#fff6eb', door: '#c47b54' },
  mungchi: { roof: '#c48752', wall: '#f7ebd8', door: '#7a5233' },
  nabi: { roof: '#9882c7', wall: '#f7f2fc', door: '#6b5994' },
  ggwaksun: { roof: '#f2c852', wall: '#fffbe8', door: '#b88836' },
  doto: { roof: '#d97c4a', wall: '#faf0e1', door: '#875132' },
  baduk: { roof: '#6da8d6', wall: '#f2f7fc', door: '#4a7294' },
  eoreum: { roof: '#76b8c4', wall: '#eef8fa', door: '#4b7e8a' },
  gureum: { roof: '#8ec484', wall: '#f6faf2', door: '#5f8a58' },
};

const VILLAGER_DEFAULT_COLORS = {
  rabbit: '#f7e5dc',
  bear: '#c28b5a',
  cat: '#f0b878',
  duck: '#fce174',
  squirrel: '#d1844d',
  dog: '#e8d7bc',
  penguin: '#5f7696',
  sheep: '#fffaf0',
};

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawShadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(46, 38, 28, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function resolveColor(val, palette) {
  if (typeof val === 'number') return palette[((val % palette.length) + palette.length) % palette.length];
  if (typeof val === 'string' && val) return val;
  return palette[0];
}

function inferIconFromId(itemId) {
  if (!itemId || typeof itemId !== 'string') return { shape: 'gift' };
  const reg = getItem(itemId);
  if (reg && reg.icon) return reg.icon;

  if (itemId === 'money_bag') return { shape: 'money_bag' };
  if (itemId === 'sapling') return { shape: 'sapling' };
  if (itemId.startsWith('recipe_')) return { shape: 'recipe' };
  if (itemId.startsWith('wall_')) return { shape: 'wallpaper' };
  if (itemId.startsWith('floor_')) return { shape: 'floor' };
  if (itemId.startsWith('seed_')) return { shape: 'seed_bag' };
  if (itemId.startsWith('flower_')) return { shape: 'flower' };
  if (itemId.startsWith('shell_')) return { shape: 'shell_fan' };
  if (itemId.startsWith('fossil')) return { shape: 'fossil' };
  if (itemId.startsWith('fish_')) return { shape: 'fish' };
  if (itemId.startsWith('bug_')) return { shape: 'bug_butterfly' };
  if (itemId.startsWith('fruit_')) {
    if (itemId.includes('pear')) return { shape: 'fruit_pear', color: '#b9d15e' };
    if (itemId.includes('orange') || itemId.includes('citrus')) return { shape: 'fruit_citrus', color: '#f49a3e' };
    return { shape: 'fruit_round', color: FRUIT_COLORS[itemId] || '#eb655b' };
  }
  if (itemId.startsWith('tool_')) {
    if (itemId.includes('net')) return { shape: 'tool_net' };
    if (itemId.includes('rod')) return { shape: 'tool_rod' };
    if (itemId.includes('shovel')) return { shape: 'tool_shovel' };
    if (itemId.includes('axe')) return { shape: 'tool_axe' };
    if (itemId.includes('can')) return { shape: 'tool_can' };
  }
  if (itemId.startsWith('mat_')) {
    if (itemId.includes('wood')) return { shape: 'wood' };
    if (itemId.includes('stone')) return { shape: 'stone' };
    if (itemId.includes('clay')) return { shape: 'clay' };
    if (itemId.includes('iron')) return { shape: 'ore' };
    if (itemId.includes('branch')) return { shape: 'branch' };
    if (itemId.includes('weed')) return { shape: 'weed' };
  }
  if (itemId.startsWith('furn_')) {
    const furnTypes = ['chair', 'table', 'bed', 'lamp', 'shelf', 'sofa', 'plant', 'rug', 'frame', 'clock', 'box', 'tv', 'desk', 'bench', 'stove'];
    for (const t of furnTypes) {
      if (itemId.includes(t)) return { shape: `furn_${t}` };
    }
    return { shape: 'furn_box' };
  }
  return { shape: 'gift' };
}

function drawEmote(ctx, emote, x, y, s, timeMs) {
  if (!emote) return;
  const bob = Math.sin(timeMs * 0.007) * s * 0.06;
  const by = y + bob;
  ctx.save();
  ctx.fillStyle = '#fff9ec';
  ctx.strokeStyle = '#d9c5a0';
  ctx.lineWidth = Math.max(1.5, s * 0.04);
  ctx.beginPath();
  ctx.arc(x, by, s * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.round(s * 0.28)}px sans-serif`;
  if (emote === 'heart') {
    ctx.fillStyle = '#ef6f7c';
    ctx.beginPath();
    ctx.arc(x - s * 0.055, by - s * 0.02, s * 0.065, 0, Math.PI * 2);
    ctx.arc(x + s * 0.055, by - s * 0.02, s * 0.065, 0, Math.PI * 2);
    ctx.moveTo(x - s * 0.115, by);
    ctx.lineTo(x, by + s * 0.12);
    ctx.lineTo(x + s * 0.115, by);
    ctx.fill();
  } else if (emote === 'surprise' || emote === '!') {
    ctx.fillStyle = '#e86a48';
    ctx.fillText('!', x, by + 1);
  } else if (emote === 'question' || emote === '?') {
    ctx.fillStyle = '#5c8ec4';
    ctx.fillText('?', x, by + 1);
  } else if (emote === 'note') {
    ctx.fillStyle = '#69b865';
    ctx.fillText('♪', x, by + 1);
  } else {
    ctx.fillStyle = '#f2b84b';
    ctx.fillText('★', x, by + 1);
  }
  ctx.restore();
}

function drawHeldTool(ctx, tool, facing, action, x, y, s, timeMs) {
  if (!tool) return;
  const raw = typeof tool === 'string' ? tool : (tool.toolType || tool.id || '');
  let shape = null;
  if (raw.includes('net')) shape = 'tool_net';
  else if (raw.includes('rod')) shape = 'tool_rod';
  else if (raw.includes('shovel')) shape = 'tool_shovel';
  else if (raw.includes('axe')) shape = 'tool_axe';
  else if (raw.includes('can')) shape = 'tool_can';
  if (!shape) return;

  const swing = action === 'swing' || action === 'dig' || action === 'water'
    ? Math.sin(timeMs * 0.025) * 0.65
    : 0;

  ctx.save();
  let ox = s * 0.34;
  let oy = -s * 0.36;
  let rot = 0.2 + swing;
  if (facing === 'left') { ox = -s * 0.36; rot = -0.5 - swing; }
  else if (facing === 'right') { ox = s * 0.36; rot = 0.5 + swing; }
  else if (facing === 'up') { ox = s * 0.28; oy = -s * 0.5; rot = -0.25 + swing; }

  ctx.translate(x + ox, y + oy);
  ctx.rotate(rot);
  drawIcon(ctx, { shape }, -s * 0.28, -s * 0.28, s * 0.56);
  ctx.restore();
}

// ==================== 개별 스프라이트 그리기 함수 ====================

function drawPlayer(ctx, sp, x, y, s, env) {
  const look = sp.look || {};
  const hair = resolveColor(look.hair, HAIR_COLORS);
  const outfit = resolveColor(look.outfit, OUTFIT_COLORS);
  const skin = resolveColor(look.skin, SKIN_COLORS);
  const facing = sp.facing || 'down';
  const phase = sp.walkPhase || 0;
  const bob = Math.abs(Math.sin(phase)) * s * 0.08;
  const footSwing = Math.sin(phase) * s * 0.1;
  const actionLift = sp.action === 'happy' ? Math.abs(Math.sin(env.timeMs * 0.012)) * s * 0.18 : 0;

  drawShadow(ctx, x, y + s * 0.12, s * 0.33, s * 0.14);

  ctx.save();
  ctx.translate(x, y - bob - actionLift);

  if (facing === 'up' && sp.tool) {
    drawHeldTool(ctx, sp.tool, facing, sp.action, 0, 0, s, env.timeMs);
  }

  // 발 (2프레임 흔들림)
  ctx.fillStyle = '#6b4f3a';
  ctx.beginPath();
  ctx.ellipse(-s * 0.12, s * 0.05 + footSwing * 0.5, s * 0.095, s * 0.065, 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.12, s * 0.05 - footSwing * 0.5, s * 0.095, s * 0.065, 0, 0, Math.PI * 2);
  ctx.fill();

  // 동그란 몸통 (옷)
  ctx.fillStyle = outfit;
  rr(ctx, -s * 0.24, -s * 0.44, s * 0.48, s * 0.46, s * 0.2);
  ctx.fill();
  // 옷깃 포인트
  ctx.fillStyle = '#fff9ec';
  ctx.beginPath();
  ctx.arc(0, -s * 0.41, s * 0.11, 0, Math.PI);
  ctx.fill();

  // 양팔
  ctx.fillStyle = outfit;
  ctx.beginPath();
  ctx.ellipse(-s * 0.27, -s * 0.26 - footSwing * 0.4, s * 0.085, s * 0.13, 0.25, 0, Math.PI * 2);
  ctx.ellipse(s * 0.27, -s * 0.26 + footSwing * 0.4, s * 0.085, s * 0.13, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // 큰 2등신 머리
  const hy = -s * 0.72;
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, hy, s * 0.33, 0, Math.PI * 2);
  ctx.fill();

  // 머리카락
  ctx.fillStyle = hair;
  if (facing === 'up') {
    ctx.beginPath();
    ctx.arc(0, hy - s * 0.02, s * 0.34, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, hy - s * 0.06, s * 0.34, Math.PI * 0.92, Math.PI * 2.08);
    ctx.quadraticCurveTo(s * 0.22, hy - s * 0.06, s * 0.1, hy - s * 0.14);
    ctx.quadraticCurveTo(0, hy - s * 0.05, -s * 0.12, hy - s * 0.14);
    ctx.quadraticCurveTo(-s * 0.26, hy - s * 0.05, -s * 0.34, hy - s * 0.06);
    ctx.fill();
    // 머리 위 잔머리 포인트
    ctx.beginPath();
    ctx.ellipse(s * 0.04, hy - s * 0.39, s * 0.09, s * 0.05, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // 얼굴 (방향별 눈·볼터치)
    const eyeOffX = facing === 'left' ? -s * 0.09 : facing === 'right' ? s * 0.09 : 0;
    ctx.fillStyle = '#3a2b20';
    if (facing === 'left' || facing === 'right') {
      ctx.beginPath();
      ctx.arc(eyeOffX * 1.4, hy + s * 0.03, s * 0.042, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(242, 138, 138, 0.55)';
      ctx.beginPath();
      ctx.ellipse(eyeOffX * 1.9, hy + s * 0.11, s * 0.06, s * 0.035, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(-s * 0.11, hy + s * 0.03, s * 0.042, 0, Math.PI * 2);
      ctx.arc(s * 0.11, hy + s * 0.03, s * 0.042, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(242, 138, 138, 0.52)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.19, hy + s * 0.1, s * 0.055, s * 0.035, 0, 0, Math.PI * 2);
      ctx.ellipse(s * 0.19, hy + s * 0.1, s * 0.055, s * 0.035, 0, 0, Math.PI * 2);
      ctx.fill();
      // 미소
      ctx.strokeStyle = '#6b4732';
      ctx.lineWidth = Math.max(1.2, s * 0.035);
      ctx.beginPath();
      ctx.arc(0, hy + s * 0.11, s * 0.055, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    // 벌 쏘임 붓기 표시 (DESIGN 5.3)
    if (sp.action === 'stung') {
      ctx.fillStyle = 'rgba(240, 120, 120, 0.65)';
      ctx.beginPath();
      ctx.arc(s * 0.14, hy + s * 0.05, s * 0.095, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (facing !== 'up' && sp.tool) {
    drawHeldTool(ctx, sp.tool, facing, sp.action, 0, 0, s, env.timeMs);
  }
  ctx.restore();
}

function drawVillager(ctx, sp, x, y, s, env) {
  const rawSp = sp.species || 'rabbit';
  const species = SPECIES_ALIAS[rawSp] || (VILLAGER_SPECIES.includes(rawSp) ? rawSp : 'rabbit');
  const bodyColor = sp.color || VILLAGER_DEFAULT_COLORS[species] || '#f2dec8';
  const shirtColor = sp.outfit || OUTFIT_COLORS[VILLAGER_SPECIES.indexOf(species) % OUTFIT_COLORS.length];
  const facing = sp.facing || 'down';
  const phase = sp.walkPhase || 0;
  const bob = sp.sleeping ? 0 : Math.abs(Math.sin(phase)) * s * 0.06;

  drawShadow(ctx, x, y + s * 0.12, s * 0.34, s * 0.14);

  ctx.save();
  ctx.translate(x, y - bob);

  // 다람쥐 큰 꼬리 (뒤쪽)
  if (species === 'squirrel') {
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(s * 0.28, -s * 0.42, s * 0.22, s * 0.32, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3e0';
    ctx.beginPath();
    ctx.ellipse(s * 0.3, -s * 0.46, s * 0.1, s * 0.16, 0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (species === 'cat') {
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = s * 0.09;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s * 0.18, -s * 0.18);
    ctx.quadraticCurveTo(s * 0.42, -s * 0.24, s * 0.34, -s * 0.46);
    ctx.stroke();
  }

  // 발
  ctx.fillStyle = species === 'duck' || species === 'penguin' ? '#f09b42' : bodyColor;
  ctx.beginPath();
  ctx.ellipse(-s * 0.12, s * 0.05, s * 0.09, s * 0.06, 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.12, s * 0.05, s * 0.09, s * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();

  // 몸통 (양은 복슬복슬 구름 양털)
  if (species === 'sheep') {
    ctx.fillStyle = bodyColor;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * s * 0.17, -s * 0.24 + Math.sin(a) * s * 0.14, s * 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = shirtColor;
    rr(ctx, -s * 0.24, -s * 0.44, s * 0.48, s * 0.46, s * 0.2);
    ctx.fill();
    if (species === 'penguin') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.2, s * 0.16, s * 0.19, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const hy = -s * 0.72;

  // 종별 귀 (머리 뒤)
  if (species === 'rabbit') {
    for (const dir of [-1, 1]) {
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.ellipse(dir * s * 0.14, hy - s * 0.42, s * 0.1, s * 0.25, dir * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f7b8c6';
      ctx.beginPath();
      ctx.ellipse(dir * s * 0.14, hy - s * 0.42, s * 0.05, s * 0.16, dir * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species === 'bear') {
    for (const dir of [-1, 1]) {
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.arc(dir * s * 0.25, hy - s * 0.24, s * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2d3b3';
      ctx.beginPath();
      ctx.arc(dir * s * 0.25, hy - s * 0.24, s * 0.065, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species === 'cat' || species === 'squirrel') {
    for (const dir of [-1, 1]) {
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.08, hy - s * 0.26);
      ctx.lineTo(dir * s * 0.28, hy - s * 0.46);
      ctx.lineTo(dir * s * 0.3, hy - s * 0.12);
      ctx.closePath();
      ctx.fill();
    }
  } else if (species === 'dog') {
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#8d6644';
      ctx.beginPath();
      ctx.ellipse(dir * s * 0.3, hy - s * 0.02, s * 0.1, s * 0.21, dir * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species === 'duck') {
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, hy - s * 0.34, s * 0.07, s * 0.11, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 머리
  ctx.fillStyle = species === 'sheep' ? '#f7e1cb' : bodyColor;
  ctx.beginPath();
  ctx.arc(0, hy, s * 0.32, 0, Math.PI * 2);
  ctx.fill();

  if (species === 'sheep') {
    // 머리 위 복슬 앞머리
    ctx.fillStyle = bodyColor;
    for (const ox of [-0.14, 0, 0.14]) {
      ctx.beginPath();
      ctx.arc(ox * s, hy - s * 0.26, s * 0.13, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species === 'penguin') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, hy + s * 0.05, s * 0.22, s * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 얼굴 (뒤돌지 않았을 때)
  if (facing !== 'up') {
    const shift = facing === 'left' ? -s * 0.07 : facing === 'right' ? s * 0.07 : 0;
    // 눈
    if (sp.sleeping) {
      ctx.strokeStyle = '#3a2b20';
      ctx.lineWidth = Math.max(1.5, s * 0.04);
      ctx.beginPath();
      ctx.moveTo(-s * 0.15 + shift, hy);
      ctx.lineTo(-s * 0.06 + shift, hy);
      ctx.moveTo(s * 0.06 + shift, hy);
      ctx.lineTo(s * 0.15 + shift, hy);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#3a2b20';
      ctx.beginPath();
      ctx.arc(-s * 0.11 + shift, hy, s * 0.042, 0, Math.PI * 2);
      ctx.arc(s * 0.11 + shift, hy, s * 0.042, 0, Math.PI * 2);
      ctx.fill();
    }

    // 종별 입·부리·주둥이
    if (species === 'duck' || species === 'penguin') {
      ctx.fillStyle = '#f29e44';
      ctx.beginPath();
      ctx.ellipse(shift, hy + s * 0.11, s * 0.13, s * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (species === 'bear' || species === 'dog') {
      ctx.fillStyle = '#fff4e3';
      ctx.beginPath();
      ctx.ellipse(shift, hy + s * 0.1, s * 0.13, s * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a3525';
      ctx.beginPath();
      ctx.ellipse(shift, hy + s * 0.07, s * 0.055, s * 0.038, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#f0919c';
      ctx.beginPath();
      ctx.arc(shift, hy + s * 0.08, s * 0.036, 0, Math.PI * 2);
      ctx.fill();
      if (species === 'cat') {
        ctx.strokeStyle = '#6b4f3a';
        ctx.lineWidth = Math.max(1, s * 0.025);
        ctx.beginPath();
        ctx.moveTo(-s * 0.25 + shift, hy + s * 0.07);
        ctx.lineTo(-s * 0.12 + shift, hy + s * 0.09);
        ctx.moveTo(s * 0.25 + shift, hy + s * 0.07);
        ctx.lineTo(s * 0.12 + shift, hy + s * 0.09);
        ctx.stroke();
      }
    }
  }

  if (sp.sleeping) {
    const zBob = Math.sin(env.timeMs * 0.004) * s * 0.07;
    ctx.fillStyle = '#5e76a8';
    ctx.font = `bold ${Math.round(s * 0.26)}px sans-serif`;
    ctx.fillText('Z', s * 0.24, hy - s * 0.34 + zBob);
  } else if (sp.emote) {
    drawEmote(ctx, sp.emote, 0, hy - s * 0.56, s, env.timeMs);
  }

  ctx.restore();
}

function drawNpc(ctx, sp, x, y, s, env) {
  const raw = sp.species || 'otter';
  const species = SPECIES_ALIAS[raw] || (NPC_SPECIES.includes(raw) ? raw : 'otter');
  drawShadow(ctx, x, y + s * 0.12, s * 0.36, s * 0.15);

  ctx.save();
  ctx.translate(x, y);
  const hy = -s * 0.72;

  if (species === 'hedgehog') {
    // 밤송이 (솔방울상회 고슴도치): 따뜻한 가시 둥근 갈기 + 초록 앞치마
    ctx.fillStyle = '#7c5538';
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * s * 0.26, hy + Math.sin(a) * s * 0.24, s * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#69b865';
    rr(ctx, -s * 0.25, -s * 0.44, s * 0.5, s * 0.46, s * 0.18);
    ctx.fill();
    ctx.fillStyle = '#fff5df';
    rr(ctx, -s * 0.15, -s * 0.32, s * 0.3, s * 0.3, s * 0.08);
    ctx.fill();

    ctx.fillStyle = '#f2d9b8';
    ctx.beginPath();
    ctx.arc(0, hy + s * 0.02, s * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3d2c20';
    ctx.beginPath();
    ctx.arc(-s * 0.1, hy, s * 0.04, 0, Math.PI * 2);
    ctx.arc(s * 0.1, hy, s * 0.04, 0, Math.PI * 2);
    ctx.arc(0, hy + s * 0.1, s * 0.055, 0, Math.PI * 2);
    ctx.fill();
  } else if (species === 'turtle') {
    // 느릿 (박물관 거북이): 둥근 등껍질 + 둥근 안경
    ctx.fillStyle = '#8b7352';
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.26, s * 0.34, s * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8cc486';
    rr(ctx, -s * 0.22, -s * 0.44, s * 0.44, s * 0.46, s * 0.18);
    ctx.fill();
    // 넥타이
    ctx.fillStyle = '#d96b5c';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.4);
    ctx.lineTo(-s * 0.07, -s * 0.22);
    ctx.lineTo(s * 0.07, -s * 0.22);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#9fd197';
    ctx.beginPath();
    ctx.arc(0, hy, s * 0.31, 0, Math.PI * 2);
    ctx.fill();
    // 둥근 안경
    ctx.strokeStyle = '#6b4f3a';
    ctx.lineWidth = Math.max(1.5, s * 0.04);
    ctx.beginPath();
    ctx.arc(-s * 0.11, hy, s * 0.09, 0, Math.PI * 2);
    ctx.arc(s * 0.11, hy, s * 0.09, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#3a2b20';
    ctx.beginPath();
    ctx.arc(-s * 0.11, hy, s * 0.036, 0, Math.PI * 2);
    ctx.arc(s * 0.11, hy, s * 0.036, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // 물결 (마을 사무소 수달): 둥근 작은 귀 + 파란 조끼 + 크림 볼
    ctx.fillStyle = '#5c9fc4';
    rr(ctx, -s * 0.25, -s * 0.44, s * 0.5, s * 0.46, s * 0.18);
    ctx.fill();
    ctx.fillStyle = '#f5d25b';
    ctx.beginPath();
    ctx.arc(0, -s * 0.34, s * 0.06, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#8e6748';
    ctx.beginPath();
    ctx.arc(-s * 0.26, hy - s * 0.2, s * 0.095, 0, Math.PI * 2);
    ctx.arc(s * 0.26, hy - s * 0.2, s * 0.095, 0, Math.PI * 2);
    ctx.arc(0, hy, s * 0.32, 0, Math.PI * 2);
    ctx.fill();
    // 크림 주둥이
    ctx.fillStyle = '#f7e9d2';
    ctx.beginPath();
    ctx.ellipse(0, hy + s * 0.1, s * 0.17, s * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2b20';
    ctx.beginPath();
    ctx.arc(-s * 0.11, hy - s * 0.02, s * 0.04, 0, Math.PI * 2);
    ctx.arc(s * 0.11, hy - s * 0.02, s * 0.04, 0, Math.PI * 2);
    ctx.ellipse(0, hy + s * 0.06, s * 0.06, s * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (sp.emote) drawEmote(ctx, sp.emote, 0, hy - s * 0.54, s, env.timeMs);
  ctx.restore();
}

function drawTree(ctx, sp, x, y, s, env) {
  const season = sp.season || env.season || 'spring';
  const pal = getPalette(season);
  const stage = sp.stage ?? 3;
  const scale = stage <= 1 ? 0.55 : stage === 2 ? 0.8 : 1;
  const shakeX = sp.shake ? Math.sin(env.timeMs * 0.04) * s * 0.08 : 0;

  drawShadow(ctx, x, y + s * 0.14, s * 0.62 * scale, s * 0.25 * scale);

  ctx.save();
  ctx.translate(x + shakeX, y);
  ctx.scale(scale, scale);

  // 기둥
  ctx.fillStyle = '#9a6b42';
  rr(ctx, -s * 0.16, -s * 0.85, s * 0.32, s * 0.92, s * 0.1);
  ctx.fill();
  ctx.fillStyle = '#b58457';
  ctx.fillRect(-s * 0.06, -s * 0.8, s * 0.08, s * 0.8);

  // 수관(구름 3겹)
  const useBlossom = season === 'spring' && sp.blossom && pal.foliageBlossom;
  const mainCol = useBlossom ? pal.foliageBlossom : pal.foliage;
  const hiCol = useBlossom ? '#fde0e8' : pal.foliageHi;

  ctx.fillStyle = mainCol;
  ctx.beginPath();
  ctx.arc(-s * 0.32, -s * 1.04, s * 0.44, 0, Math.PI * 2);
  ctx.arc(s * 0.32, -s * 1.04, s * 0.44, 0, Math.PI * 2);
  ctx.arc(0, -s * 1.38, s * 0.52, 0, Math.PI * 2);
  ctx.fill();

  // 밝은 위쪽 하이라이트(겨울엔 눈 모자)
  ctx.fillStyle = hiCol;
  ctx.beginPath();
  ctx.arc(-s * 0.18, -s * 1.48, s * 0.28, 0, Math.PI * 2);
  ctx.arc(s * 0.18, -s * 1.4, s * 0.22, 0, Math.PI * 2);
  ctx.fill();

  // 과일 (최대 3개)
  const count = sp.fruit ? (sp.fruitCount ?? 3) : 0;
  if (count > 0) {
    const fCol = FRUIT_COLORS[sp.fruit] || '#eb655b';
    const spots = [[-0.28, -1.08], [0.26, -1.05], [0, -1.36]];
    for (let i = 0; i < Math.min(3, count); i++) {
      const [fx, fy] = spots[i];
      ctx.fillStyle = fCol;
      ctx.beginPath();
      ctx.arc(fx * s, fy * s, s * 0.125, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(fx * s - s * 0.04, fy * s - s * 0.04, s * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawStump(ctx, _sp, x, y, s) {
  drawShadow(ctx, x, y + s * 0.12, s * 0.36, s * 0.15);
  ctx.fillStyle = '#8e613b';
  rr(ctx, x - s * 0.26, y - s * 0.2, s * 0.52, s * 0.3, s * 0.09);
  ctx.fill();
  ctx.fillStyle = '#e5c699';
  ctx.beginPath();
  ctx.ellipse(x, y - s * 0.18, s * 0.26, s * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b89162';
  ctx.lineWidth = Math.max(1, s * 0.035);
  ctx.beginPath();
  ctx.ellipse(x, y - s * 0.18, s * 0.14, s * 0.07, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawSapling(ctx, _sp, x, y, s) {
  drawShadow(ctx, x, y + s * 0.1, s * 0.22, s * 0.09);
  ctx.strokeStyle = '#8d6442';
  ctx.lineWidth = Math.max(2, s * 0.08);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.06);
  ctx.lineTo(x, y - s * 0.26);
  ctx.stroke();
  ctx.fillStyle = '#7cc576';
  ctx.beginPath();
  ctx.ellipse(x - s * 0.14, y - s * 0.3, s * 0.16, s * 0.09, -0.45, 0, Math.PI * 2);
  ctx.ellipse(x + s * 0.14, y - s * 0.34, s * 0.16, s * 0.09, 0.45, 0, Math.PI * 2);
  ctx.fill();
}

function drawRock(ctx, sp, x, y, s, env) {
  drawShadow(ctx, x, y + s * 0.14, s * 0.42, s * 0.18);
  ctx.fillStyle = '#9aa3aa';
  ctx.beginPath();
  ctx.ellipse(x, y - s * 0.1, s * 0.38, s * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c4cdd3';
  ctx.beginPath();
  ctx.ellipse(x - s * 0.1, y - s * 0.2, s * 0.18, s * 0.11, -0.3, 0, Math.PI * 2);
  ctx.fill();
  if (sp.money) {
    const twinkle = 0.5 + 0.5 * Math.sin(env.timeMs * 0.008);
    ctx.fillStyle = `rgba(255, 224, 102, ${0.5 + twinkle * 0.5})`;
    ctx.beginPath();
    ctx.arc(x + s * 0.14, y - s * 0.24, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWeed(ctx, sp, x, y, s, env) {
  const season = sp.season || env.season || 'spring';
  const col = season === 'autumn' ? '#b38b47' : season === 'winter' ? '#8ca89f' : '#5ca856';
  ctx.strokeStyle = col;
  ctx.lineWidth = Math.max(2, s * 0.075);
  ctx.lineCap = 'round';
  for (const [dx, dy] of [[-0.2, -0.22], [-0.04, -0.32], [0.14, -0.26], [0.24, -0.14]]) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.1);
    ctx.quadraticCurveTo(x + dx * s * 0.35, y - s * 0.04, x + dx * s, y + dy * s);
    ctx.stroke();
  }
}

function drawFlower(ctx, sp, x, y, s, env) {
  const rawSp = sp.species || 'cosmos';
  const species = FLOWER_ALIAS[rawSp] || (FLOWER_SPECIES.includes(rawSp) ? rawSp : 'cosmos');
  const col = FLOWER_COLORS[sp.color] || sp.color || '#f598b4';
  const stage = sp.stage ?? 2;

  // 잎받침
  ctx.fillStyle = '#5eb358';
  ctx.beginPath();
  ctx.ellipse(x - s * 0.14, y + s * 0.06, s * 0.14, s * 0.07, -0.3, 0, Math.PI * 2);
  ctx.ellipse(x + s * 0.14, y + s * 0.06, s * 0.14, s * 0.07, 0.3, 0, Math.PI * 2);
  ctx.fill();

  if (stage <= 0) {
    ctx.fillStyle = '#78c971';
    ctx.beginPath();
    ctx.arc(x, y - s * 0.04, s * 0.09, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  const blooms = stage === 1 ? [[0, -0.12]] : [[-0.14, -0.14], [0.14, -0.12], [0, -0.24]];
  for (const [bx, by] of blooms) {
    const fx = x + bx * s;
    const fy = y + by * s;
    ctx.strokeStyle = '#4e9c49';
    ctx.lineWidth = Math.max(1.5, s * 0.05);
    ctx.beginPath();
    ctx.moveTo(fx, y + s * 0.04);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    ctx.fillStyle = col;
    if (species === 'tulip') {
      ctx.beginPath();
      ctx.arc(fx, fy, s * 0.11, 0, Math.PI);
      ctx.lineTo(fx - s * 0.11, fy - s * 0.1);
      ctx.lineTo(fx, fy - s * 0.02);
      ctx.lineTo(fx + s * 0.11, fy - s * 0.1);
      ctx.closePath();
      ctx.fill();
    } else if (species === 'lily') {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(fx + Math.cos(a) * s * 0.09, fy + Math.sin(a) * s * 0.09, s * 0.08, s * 0.04, a, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (species === 'rose') {
      ctx.beginPath();
      ctx.arc(fx, fy, s * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = Math.max(1, s * 0.03);
      ctx.beginPath();
      ctx.arc(fx, fy, s * 0.06, 0, Math.PI * 1.6);
      ctx.stroke();
    } else if (species === 'pansy') {
      ctx.beginPath();
      ctx.arc(fx - s * 0.06, fy - s * 0.04, s * 0.08, 0, Math.PI * 2);
      ctx.arc(fx + s * 0.06, fy - s * 0.04, s * 0.08, 0, Math.PI * 2);
      ctx.arc(fx, fy + s * 0.06, s * 0.09, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4e3942';
      ctx.beginPath();
      ctx.arc(fx, fy, s * 0.045, 0, Math.PI * 2);
      ctx.fill();
    } else if (species === 'mum') {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * s * 0.08, fy + Math.sin(a) * s * 0.08, s * 0.055, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffe57a';
      ctx.beginPath();
      ctx.arc(fx, fy, s * 0.05, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // cosmos (5 petals)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * s * 0.08, fy + Math.sin(a) * s * 0.08, s * 0.06, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(fx, fy, s * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 물 준 꽃 반짝임
  if (sp.watered) {
    const g = 0.5 + 0.5 * Math.sin(env.timeMs * 0.008 + x);
    ctx.fillStyle = `rgba(170, 232, 255, ${0.45 + g * 0.55})`;
    ctx.beginPath();
    ctx.arc(x + s * 0.2, y - s * 0.28, s * 0.055, 0, Math.PI * 2);
    ctx.arc(x - s * 0.18, y - s * 0.2, s * 0.04, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawShell(ctx, sp, x, y, s) {
  const variants = ['shell_spiral', 'shell_fan', 'shell_round'];
  const v = typeof sp.variant === 'number'
    ? variants[Math.abs(sp.variant) % 3]
    : (variants.includes(sp.variant) ? sp.variant : 'shell_fan');
  drawShadow(ctx, x, y + s * 0.08, s * 0.24, s * 0.1);
  drawIcon(ctx, { shape: v }, x - s * 0.28, y - s * 0.3, s * 0.56);
}

function drawDigSpot(ctx, sp, x, y, s, env) {
  // 갈라진 별 모양 흙 표시
  ctx.strokeStyle = '#6b4d32';
  ctx.lineWidth = Math.max(2, s * 0.075);
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * s * 0.26, y + Math.sin(a) * s * 0.2);
    ctx.stroke();
  }
  if (sp.shiny) {
    const pulse = 0.5 + 0.5 * Math.sin(env.timeMs * 0.007);
    ctx.fillStyle = `rgba(255, 232, 118, ${0.5 + pulse * 0.5})`;
    ctx.beginPath();
    ctx.arc(x, y - s * 0.08, s * (0.12 + pulse * 0.08), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHole(ctx, _sp, x, y, s) {
  ctx.fillStyle = '#9c7853';
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.36, s * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#473322';
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.02, s * 0.28, s * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBottle(ctx, _sp, x, y, s) {
  drawShadow(ctx, x, y + s * 0.08, s * 0.26, s * 0.1);
  ctx.save();
  ctx.translate(x, y - s * 0.06);
  ctx.rotate(0.55);
  drawIcon(ctx, { shape: 'bottle' }, -s * 0.28, -s * 0.28, s * 0.56);
  ctx.restore();
}

function drawDroppedItem(ctx, sp, x, y, s, env) {
  const icon = sp.icon || inferIconFromId(sp.itemId);
  const bob = Math.sin(env.timeMs * 0.005 + x) * s * 0.04;
  drawShadow(ctx, x, y + s * 0.12, s * 0.26, s * 0.11);
  drawIcon(ctx, icon, x - s * 0.32, y - s * 0.42 + bob, s * 0.64);
}

function drawBuilding(ctx, sp, x, y, s, env) {
  const id = sp.id || 'home';
  const level = sp.level ?? 1;
  const isNight = (env.light ?? 1) < 0.78;
  const winCol = isNight ? '#ffe394' : '#a9ddf2';

  ctx.save();
  ctx.translate(x, y);

  if (id === 'home' && level === 0) {
    // 0단계: 아늑한 파스텔 텐트
    drawShadow(ctx, 0, s * 0.1, s * 1.15, s * 0.42);
    ctx.fillStyle = '#e7f4dc';
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.85);
    ctx.lineTo(s * 1.15, s * 0.1);
    ctx.lineTo(-s * 1.15, s * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7cc576';
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.85);
    ctx.lineTo(s * 0.55, -s * 0.9);
    ctx.lineTo(-s * 0.55, -s * 0.9);
    ctx.closePath();
    ctx.fill();
    // 입구 플랩
    ctx.fillStyle = isNight ? '#ffd97d' : '#5e4430';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.92);
    ctx.lineTo(s * 0.32, s * 0.1);
    ctx.lineTo(-s * 0.32, s * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  let bw = s * 2.5;
  let bh = s * 1.5;
  let roofCol = '#e67e6e';
  let wallCol = '#fff6e5';
  let doorCol = '#9e6b42';

  if (id === 'office') {
    bw = s * 3.1;
    bh = s * 1.65;
    roofCol = '#68ab64';
    wallCol = '#fcf5e3';
    doorCol = '#7a5233';
  } else if (id === 'shop') {
    bw = s * 2.9;
    bh = s * 1.55;
    roofCol = '#d97a4a';
    wallCol = '#f7e6c4';
    doorCol = '#8a5934';
  } else if (id === 'museum') {
    bw = s * 3.4;
    bh = s * 1.85;
    roofCol = '#5c7e9c';
    wallCol = '#f2ede1';
    doorCol = '#6b5340';
  } else if (id.startsWith('house_')) {
    const vid = id.slice(6);
    const theme = VILLAGER_HOUSE_THEMES[vid] || { roof: '#7fb3d5', wall: '#fff8ec', door: '#8e6240' };
    bw = s * 2.35;
    bh = s * 1.38;
    roofCol = theme.roof;
    wallCol = theme.wall;
    doorCol = theme.door;
  } else if (id === 'home') {
    if (level >= 2) bw = s * 2.85;
    if (level >= 3) bh = s * 1.9;
    if (level >= 4) { bw = s * 3.1; bh = s * 2.05; }
    roofCol = level >= 4 ? '#5c9c70' : level >= 3 ? '#6aa8cf' : '#e67e6e';
  }

  // 바닥 그림자
  drawShadow(ctx, 0, s * 0.12, bw * 0.56, s * 0.4);

  // 지하층(집 4단계) 돌 기초
  if (id === 'home' && level >= 4) {
    ctx.fillStyle = '#b4b2ac';
    rr(ctx, -bw * 0.5, -s * 0.3, bw, s * 0.42, s * 0.08);
    ctx.fill();
  }

  // 건물 벽체
  ctx.fillStyle = wallCol;
  rr(ctx, -bw * 0.48, -bh, bw * 0.96, bh + s * 0.08, s * 0.14);
  ctx.fill();

  // 지붕
  ctx.fillStyle = roofCol;
  if (id === 'museum') {
    // 박물관 둥근 돔 + 처마
    ctx.beginPath();
    ctx.arc(0, -bh, bw * 0.34, Math.PI, Math.PI * 2);
    ctx.fill();
    rr(ctx, -bw * 0.53, -bh - s * 0.24, bw * 1.06, s * 0.36, s * 0.12);
    ctx.fill();
    // 기둥 4개
    ctx.fillStyle = '#e6dfd0';
    for (const px of [-0.36, -0.18, 0.18, 0.36]) {
      ctx.fillRect(px * bw - s * 0.08, -bh + s * 0.12, s * 0.16, bh - s * 0.1);
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(-bw * 0.56, -bh + s * 0.18);
    ctx.lineTo(-bw * 0.36, -bh - s * 0.85);
    ctx.lineTo(bw * 0.36, -bh - s * 0.85);
    ctx.lineTo(bw * 0.56, -bh + s * 0.18);
    ctx.closePath();
    ctx.fill();
    // 굴뚝 (집 2단계 이상)
    if (id === 'home' && level >= 2) {
      ctx.fillStyle = '#c47a5e';
      rr(ctx, bw * 0.22, -bh - s * 1.15, s * 0.34, s * 0.55, s * 0.06);
      ctx.fill();
    }
  }

  // 사무소 시계탑
  if (id === 'office') {
    ctx.fillStyle = '#fff9ec';
    ctx.beginPath();
    ctx.arc(0, -bh - s * 0.35, s * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5e4430';
    ctx.lineWidth = Math.max(1.5, s * 0.045);
    ctx.beginPath();
    ctx.moveTo(0, -bh - s * 0.35);
    ctx.lineTo(0, -bh - s * 0.52);
    ctx.moveTo(0, -bh - s * 0.35);
    ctx.lineTo(s * 0.12, -bh - s * 0.3);
    ctx.stroke();
  }

  // 상점 줄무늬 차양
  if (id === 'shop') {
    const stripes = 6;
    const sw = (bw * 0.96) / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#eb7a6b' : '#fff9ec';
      ctx.fillRect(-bw * 0.48 + i * sw, -bh + s * 0.05, sw + 0.5, s * 0.34);
    }
  }

  // 아치형 문
  ctx.fillStyle = doorCol;
  rr(ctx, -s * 0.28, -s * 0.82, s * 0.56, s * 0.88, s * 0.24);
  ctx.fill();
  ctx.fillStyle = '#ffe07d';
  ctx.beginPath();
  ctx.arc(s * 0.15, -s * 0.38, s * 0.05, 0, Math.PI * 2);
  ctx.fill();

  // 창문 (밤에는 따뜻한 노란빛)
  const winXs = bw >= s * 2.7 ? [-bw * 0.3, bw * 0.3] : [bw * 0.28];
  for (const wx of winXs) {
    ctx.fillStyle = '#fff9ec';
    rr(ctx, wx - s * 0.24, -s * 0.88, s * 0.48, s * 0.46, s * 0.1);
    ctx.fill();
    ctx.fillStyle = winCol;
    rr(ctx, wx - s * 0.19, -s * 0.83, s * 0.38, s * 0.36, s * 0.07);
    ctx.fill();
  }
  // 2층 창문 (집 3~4단계)
  if (id === 'home' && level >= 3) {
    ctx.fillStyle = '#fff9ec';
    rr(ctx, -s * 0.26, -bh + s * 0.24, s * 0.52, s * 0.42, s * 0.1);
    ctx.fill();
    ctx.fillStyle = winCol;
    rr(ctx, -s * 0.2, -bh + s * 0.29, s * 0.4, s * 0.32, s * 0.07);
    ctx.fill();
  }

  ctx.restore();
}

function drawBug(ctx, sp, x, y, s, env) {
  const shape = sp.shape || 'bug_butterfly';
  const flying = Boolean(sp.flying);
  const hover = flying ? -s * 0.45 + Math.sin(env.timeMs * 0.012 + x) * s * 0.14 : -s * 0.05;
  const flutter = flying ? 0.88 + 0.14 * Math.sin(env.timeMs * 0.03 + y) : 1;

  drawShadow(ctx, x, y + s * 0.08, s * (flying ? 0.18 : 0.22), s * 0.08);

  ctx.save();
  ctx.translate(x, y + hover);
  ctx.scale(flutter, 1);
  drawIcon(ctx, { shape, color: sp.color, color2: sp.color2 }, -s * 0.34, -s * 0.34, s * 0.68);
  ctx.restore();
}

function drawFurniture(ctx, sp, x, y, s) {
  const icon = sp.icon || inferIconFromId(sp.itemId);
  const isRug = icon.shape === 'furn_rug';
  const isWall = Boolean(sp.wall) || icon.shape === 'furn_frame' || icon.shape === 'furn_clock';
  const rot = ((sp.rot ?? 0) % 4 + 4) % 4;
  const scaleX = rot === 2 ? -1 : 1;
  const sizeMult = sp.size && sp.size[0] >= 2 ? 1.35 : 1.08;

  if (!isRug && !isWall) {
    drawShadow(ctx, x, y + s * 0.14, s * 0.42 * sizeMult, s * 0.16);
  }

  ctx.save();
  ctx.translate(x, y - (isRug ? 0 : s * 0.18));
  ctx.scale(scaleX, rot === 1 || rot === 3 ? 0.94 : 1);
  const drawSize = s * sizeMult;
  drawIcon(ctx, icon, -drawSize * 0.5, -drawSize * 0.5, drawSize);
  ctx.restore();
}

function drawLamp(ctx, _sp, x, y, s, env) {
  const isNight = (env.light ?? 1) < 0.78;
  drawShadow(ctx, x, y + s * 0.12, s * 0.24, s * 0.1);
  // 기둥
  ctx.fillStyle = '#4f585e';
  rr(ctx, x - s * 0.06, y - s * 1.12, s * 0.12, s * 1.22, s * 0.04);
  ctx.fill();
  // 받침
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.08, s * 0.18, s * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();
  // 등불 머리
  ctx.fillStyle = isNight ? '#ffe68c' : '#e6f2f5';
  ctx.beginPath();
  ctx.arc(x, y - s * 1.2, s * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4f585e';
  ctx.beginPath();
  ctx.arc(x, y - s * 1.32, s * 0.2, Math.PI, Math.PI * 2);
  ctx.fill();
}

function drawSign(ctx, _sp, x, y, s) {
  drawShadow(ctx, x, y + s * 0.12, s * 0.26, s * 0.1);
  ctx.fillStyle = '#8a5d38';
  ctx.fillRect(x - s * 0.06, y - s * 0.45, s * 0.12, s * 0.55);
  ctx.fillStyle = '#d9b17c';
  rr(ctx, x - s * 0.36, y - s * 0.85, s * 0.72, s * 0.46, s * 0.09);
  ctx.fill();
  ctx.fillStyle = '#6b4f3a';
  ctx.fillRect(x - s * 0.24, y - s * 0.72, s * 0.48, s * 0.06);
  ctx.fillRect(x - s * 0.24, y - s * 0.58, s * 0.34, s * 0.06);
}

function drawFence(ctx, _sp, x, y, s) {
  drawShadow(ctx, x, y + s * 0.1, s * 0.46, s * 0.1);
  ctx.fillStyle = '#c99963';
  ctx.fillRect(x - s * 0.48, y - s * 0.36, s * 0.96, s * 0.1);
  ctx.fillRect(x - s * 0.48, y - s * 0.14, s * 0.96, s * 0.1);
  ctx.fillStyle = '#dfb583';
  for (const px of [-0.34, 0, 0.34]) {
    rr(ctx, x + px * s - s * 0.09, y - s * 0.56, s * 0.18, s * 0.64, s * 0.08);
    ctx.fill();
  }
}

function drawBench(ctx, _sp, x, y, s) {
  drawShadow(ctx, x, y + s * 0.14, s * 0.56, s * 0.16);
  // 다리
  ctx.fillStyle = '#6b4f3a';
  ctx.fillRect(x - s * 0.42, y - s * 0.16, s * 0.1, s * 0.3);
  ctx.fillRect(x + s * 0.32, y - s * 0.16, s * 0.1, s * 0.3);
  // 등받이
  ctx.fillStyle = '#c89258';
  rr(ctx, x - s * 0.48, y - s * 0.54, s * 0.96, s * 0.22, s * 0.07);
  ctx.fill();
  // 좌판
  ctx.fillStyle = '#dca86e';
  rr(ctx, x - s * 0.52, y - s * 0.28, s * 1.04, s * 0.2, s * 0.07);
  ctx.fill();
}

const SPRITE_DRAWERS = {
  player: drawPlayer,
  villager: drawVillager,
  npc: drawNpc,
  tree: drawTree,
  stump: drawStump,
  sapling: drawSapling,
  rock: drawRock,
  weed: drawWeed,
  flower: drawFlower,
  shell: drawShell,
  digSpot: drawDigSpot,
  hole: drawHole,
  bottle: drawBottle,
  item: drawDroppedItem,
  building: drawBuilding,
  bug: drawBug,
  furniture: drawFurniture,
  lamp: drawLamp,
  sign: drawSign,
  fence: drawFence,
  bench: drawBench,
  fishShadow: (ctx, sp, x, y, s, env) => drawFishShadow(ctx, x, y, s, sp.size, env.timeMs, (sp.x ?? 0) * 3 + (sp.y ?? 0) * 7),
};

export const SUPPORTED_SPRITE_KINDS = Object.freeze(Object.keys(SPRITE_DRAWERS));

export function drawSprite(ctx, sprite, sx, sy, s, env = { timeMs: 0, season: 'spring', light: 1 }) {
  if (!ctx || !sprite) return;
  const fn = SPRITE_DRAWERS[sprite.kind];
  if (fn) {
    fn(ctx, sprite, sx, sy, s, env);
  } else {
    drawDroppedItem(ctx, sprite, sx, sy, s, env);
  }
}
