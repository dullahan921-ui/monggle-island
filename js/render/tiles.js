// 섬 지형 타일(9종) + 계절 색표 + 물 애니메이션 + 실내 벽지·바닥(각 12종) (DESIGN 4.1, 6, 8.5)

export const TILE = {
  SEA: 0,
  SAND: 1,
  GRASS: 2,
  RIVER: 3,
  POND: 4,
  PATH: 5,
  BRIDGE: 6,
  PLAZA: 7,
  ROCKSHORE: 8,
};

export const WALLPAPER_IDS = [
  'wall_01', 'wall_02', 'wall_03', 'wall_04', 'wall_05', 'wall_06',
  'wall_07', 'wall_08', 'wall_09', 'wall_10', 'wall_11', 'wall_12',
];

export const FLOOR_IDS = [
  'floor_01', 'floor_02', 'floor_03', 'floor_04', 'floor_05', 'floor_06',
  'floor_07', 'floor_08', 'floor_09', 'floor_10', 'floor_11', 'floor_12',
];

export const SEASON_PALETTE = {
  spring: {
    grass: '#8cd17a',
    grassAlt: '#7fc76e',
    grassAccent: '#a5df92',
    grassFleck: '#f9c7d4',
    sand: '#f3e1b3',
    sandAlt: '#ebd49d',
    sea: '#63b9d8',
    seaDeep: '#4ca6c8',
    river: '#69c2dd',
    pond: '#5fb6d2',
    path: '#dfcaa4',
    pathEdge: '#cbb38a',
    plaza: '#e4d8c4',
    plazaAlt: '#d8c9b2',
    bridge: '#c58f59',
    bridgeDark: '#9e6b3d',
    rockshore: '#8d99a1',
    rockshoreHi: '#adb7be',
    foliage: '#76c465',
    foliageHi: '#a4df8e',
    foliageBlossom: '#f8b9cb',
  },
  summer: {
    grass: '#6bc266',
    grassAlt: '#5fb65a',
    grassAccent: '#86d67d',
    grassFleck: '#e6f08c',
    sand: '#f5dc9c',
    sandAlt: '#ecd089',
    sea: '#48add4',
    seaDeep: '#3596bd',
    river: '#55badc',
    pond: '#4badcf',
    path: '#dec79d',
    pathEdge: '#c5aa7d',
    plaza: '#e5d9c3',
    plazaAlt: '#d6c6ac',
    bridge: '#bf8750',
    bridgeDark: '#966335',
    rockshore: '#87939c',
    rockshoreHi: '#a7b2ba',
    foliage: '#4ea854',
    foliageHi: '#74c973',
    foliageBlossom: null,
  },
  autumn: {
    grass: '#c6b064',
    grassAlt: '#b89f54',
    grassAccent: '#d6c278',
    grassFleck: '#e58a4f',
    sand: '#ebd5a3',
    sandAlt: '#dfc690',
    sea: '#5ba2bc',
    seaDeep: '#488ca6',
    river: '#64acc4',
    pond: '#589fb8',
    path: '#d7be96',
    pathEdge: '#bda279',
    plaza: '#dfd2bc',
    plazaAlt: '#d1c1a8',
    bridge: '#b67d4a',
    bridgeDark: '#8c5a30',
    rockshore: '#8b8e94',
    rockshoreHi: '#a9acb2',
    foliage: '#d97a41',
    foliageHi: '#f0a657',
    foliageBlossom: null,
  },
  winter: {
    grass: '#e7f1f5',
    grassAlt: '#d9e7ee',
    grassAccent: '#f7fbfd',
    grassFleck: '#c4dce8',
    sand: '#e5dcc7',
    sandAlt: '#d9ceb6',
    sea: '#588db3',
    seaDeep: '#44769c',
    river: '#679dc2',
    pond: '#79adc9',
    path: '#d8d2c6',
    pathEdge: '#c3bbb0',
    plaza: '#e2e0dc',
    plazaAlt: '#d4d3d1',
    bridge: '#b58a63',
    bridgeDark: '#8d6644',
    rockshore: '#8694a0',
    rockshoreHi: '#b7c5d1',
    foliage: '#6d9b88',
    foliageHi: '#eef6fa',
    foliageBlossom: null,
  },
};

export function getPalette(season) {
  return SEASON_PALETTE[season] || SEASON_PALETTE.spring;
}

// 결정적 타일 해시 (0~1)
export function tileHash(x, y, salt = 0) {
  let h = (x * 374761393 + y * 668265263 + salt * 1442695041) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function readTile(map, x, y) {
  if (!map || typeof map.tileAt !== 'function') return TILE.SEA;
  if (x < 0 || y < 0 || x >= map.w || y >= map.h) return TILE.SEA;
  const v = map.tileAt(x, y);
  return typeof v === 'number' ? v : Number(v);
}

export function isWater(code) {
  return code === TILE.SEA || code === TILE.RIVER || code === TILE.POND;
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

// 정적 타일 1칸을 오프스크린 덩어리 캔버스에 그린다.
export function drawStaticTile(ctx, map, tx, ty, px, py, s, season) {
  const pal = getPalette(season);
  const code = readTile(map, tx, ty);
  const h1 = tileHash(tx, ty, 1);
  const h2 = tileHash(tx, ty, 2);
  const h3 = tileHash(tx, ty, 3);

  const n = readTile(map, tx, ty - 1);
  const so = readTile(map, tx, ty + 1);
  const w = readTile(map, tx - 1, ty);
  const e = readTile(map, tx + 1, ty);

  if (code === TILE.SEA) {
    ctx.fillStyle = h1 > 0.5 ? pal.sea : pal.seaDeep;
    ctx.fillRect(px, py, s + 0.5, s + 0.5);
    // 육지 근처 얕은 물빛
    if (!isWater(n) || !isWater(so) || !isWater(w) || !isWater(e)) {
      ctx.fillStyle = 'rgba(180, 238, 245, 0.28)';
      ctx.fillRect(px, py, s + 0.5, s + 0.5);
    }
    return;
  }

  if (code === TILE.RIVER) {
    ctx.fillStyle = pal.river;
    ctx.fillRect(px, py, s + 0.5, s + 0.5);
    // 강둑 그림자
    ctx.fillStyle = 'rgba(72, 102, 74, 0.2)';
    if (!isWater(n) && n !== TILE.BRIDGE) ctx.fillRect(px, py, s, s * 0.16);
    if (!isWater(w) && w !== TILE.BRIDGE) ctx.fillRect(px, py, s * 0.12, s);
    if (!isWater(e) && e !== TILE.BRIDGE) ctx.fillRect(px + s * 0.88, py, s * 0.12, s);
    return;
  }

  if (code === TILE.POND) {
    ctx.fillStyle = pal.pond;
    ctx.fillRect(px, py, s + 0.5, s + 0.5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    if (!isWater(n)) ctx.fillRect(px, py, s, s * 0.14);
    if (!isWater(so)) ctx.fillRect(px, py + s * 0.88, s, s * 0.12);
    return;
  }

  if (code === TILE.SAND) {
    ctx.fillStyle = h1 > 0.45 ? pal.sand : pal.sandAlt;
    ctx.fillRect(px, py, s + 0.5, s + 0.5);
    // 모래 결/작은 조약돌
    ctx.fillStyle = 'rgba(196, 165, 114, 0.35)';
    if (h2 < 0.55) {
      ctx.beginPath();
      ctx.arc(px + s * (0.25 + h1 * 0.5), py + s * (0.28 + h3 * 0.45), Math.max(1.2, s * 0.045), 0, Math.PI * 2);
      ctx.fill();
    }
    if (h3 > 0.65) {
      ctx.fillStyle = 'rgba(255, 252, 238, 0.45)';
      ctx.beginPath();
      ctx.ellipse(px + s * 0.65, py + s * 0.68, s * 0.09, s * 0.04, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // 바닷가 젖은 모래 경계
    ctx.fillStyle = 'rgba(182, 148, 96, 0.26)';
    if (so === TILE.SEA) ctx.fillRect(px, py + s * 0.8, s, s * 0.2);
    if (n === TILE.SEA) ctx.fillRect(px, py, s, s * 0.2);
    if (w === TILE.SEA) ctx.fillRect(px, py, s * 0.2, s);
    if (e === TILE.SEA) ctx.fillRect(px + s * 0.8, py, s * 0.2, s);
    return;
  }

  if (code === TILE.ROCKSHORE) {
    ctx.fillStyle = pal.sea;
    ctx.fillRect(px, py, s + 0.5, s + 0.5);
    ctx.fillStyle = pal.rockshore;
    roundRectPath(ctx, px + s * 0.06, py + s * 0.1, s * 0.88, s * 0.82, s * 0.3);
    ctx.fill();
    ctx.fillStyle = pal.rockshoreHi;
    ctx.beginPath();
    ctx.ellipse(px + s * 0.42, py + s * 0.36, s * 0.26, s * 0.15, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(54, 65, 76, 0.2)';
    ctx.beginPath();
    ctx.ellipse(px + s * 0.52, py + s * 0.78, s * 0.3, s * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // 풀밭 기반 (GRASS, PATH, PLAZA)
  ctx.fillStyle = (tx + ty) % 2 === 0 ? pal.grass : pal.grassAlt;
  ctx.fillRect(px, py, s + 0.5, s + 0.5);

  // 모래와 맞닿는 부드러운 가장자리
  if (so === TILE.SAND) {
    ctx.fillStyle = pal.sand;
    ctx.fillRect(px, py + s * 0.84, s, s * 0.16);
  }
  if (n === TILE.SAND) {
    ctx.fillStyle = pal.sand;
    ctx.fillRect(px, py, s, s * 0.14);
  }

  if (code === TILE.GRASS) {
    // 은은한 잔디/눈 무늬
    ctx.fillStyle = pal.grassAccent;
    if (h1 < 0.45) {
      ctx.beginPath();
      ctx.ellipse(px + s * (0.25 + h2 * 0.5), py + s * (0.3 + h3 * 0.4), s * 0.14, s * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (h2 > 0.72) {
      ctx.fillStyle = pal.grassFleck;
      ctx.beginPath();
      ctx.arc(px + s * (0.2 + h3 * 0.6), py + s * (0.25 + h1 * 0.5), Math.max(1.5, s * 0.055), 0, Math.PI * 2);
      ctx.fill();
    }
    // 둥근 잔디 잎 2가닥
    if (season !== 'winter' && h3 < 0.35) {
      ctx.strokeStyle = 'rgba(54, 108, 48, 0.22)';
      ctx.lineWidth = Math.max(1, s * 0.045);
      ctx.lineCap = 'round';
      const gx = px + s * (0.3 + h1 * 0.4);
      const gy = py + s * (0.55 + h2 * 0.25);
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - s * 0.06, gy - s * 0.11);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + s * 0.06, gy - s * 0.1);
      ctx.stroke();
    }
    return;
  }

  if (code === TILE.PATH) {
    const pad = s * 0.06;
    const x0 = w === TILE.PATH || w === TILE.PLAZA || w === TILE.BRIDGE ? px : px + pad;
    const x1 = e === TILE.PATH || e === TILE.PLAZA || e === TILE.BRIDGE ? px + s : px + s - pad;
    const y0 = n === TILE.PATH || n === TILE.PLAZA || n === TILE.BRIDGE ? py : py + pad;
    const y1 = so === TILE.PATH || so === TILE.PLAZA || so === TILE.BRIDGE ? py + s : py + s - pad;
    ctx.fillStyle = pal.path;
    roundRectPath(ctx, x0, y0, x1 - x0, y1 - y0, s * 0.2);
    ctx.fill();
    // 둥근 돌 판 2~3개
    ctx.fillStyle = pal.pathEdge;
    ctx.globalAlpha = 0.4;
    roundRectPath(ctx, px + s * 0.16, py + s * 0.18, s * 0.3, s * 0.26, s * 0.08);
    ctx.fill();
    roundRectPath(ctx, px + s * 0.52, py + s * 0.5, s * 0.32, s * 0.28, s * 0.08);
    ctx.fill();
    ctx.globalAlpha = 1;
    return;
  }

  if (code === TILE.PLAZA) {
    ctx.fillStyle = (tx + ty) % 2 === 0 ? pal.plaza : pal.plazaAlt;
    ctx.fillRect(px, py, s + 0.5, s + 0.5);
    ctx.strokeStyle = 'rgba(130, 112, 92, 0.2)';
    ctx.lineWidth = Math.max(1, s * 0.035);
    roundRectPath(ctx, px + s * 0.07, py + s * 0.07, s * 0.86, s * 0.86, s * 0.14);
    ctx.stroke();
    return;
  }

  if (code === TILE.BRIDGE) {
    // 아래 물 비침 + 나무 널빤지
    ctx.fillStyle = pal.river;
    ctx.fillRect(px, py, s + 0.5, s + 0.5);
    const horizontal = isWater(n) || isWater(so);
    ctx.fillStyle = pal.bridge;
    ctx.fillRect(px, py, s + 0.5, s + 0.5);
    ctx.strokeStyle = pal.bridgeDark;
    ctx.lineWidth = Math.max(1, s * 0.045);
    if (horizontal) {
      for (let i = 1; i <= 3; i++) {
        const lx = px + (s * i) / 4;
        ctx.beginPath();
        ctx.moveTo(lx, py + s * 0.08);
        ctx.lineTo(lx, py + s * 0.92);
        ctx.stroke();
      }
      // 위아래 난간
      if (n !== TILE.BRIDGE) {
        ctx.fillStyle = pal.bridgeDark;
        ctx.fillRect(px, py, s, s * 0.15);
      }
      if (so !== TILE.BRIDGE) {
        ctx.fillStyle = pal.bridgeDark;
        ctx.fillRect(px, py + s * 0.85, s, s * 0.15);
      }
    } else {
      for (let i = 1; i <= 3; i++) {
        const ly = py + (s * i) / 4;
        ctx.beginPath();
        ctx.moveTo(px + s * 0.08, ly);
        ctx.lineTo(px + s * 0.92, ly);
        ctx.stroke();
      }
      if (w !== TILE.BRIDGE) {
        ctx.fillStyle = pal.bridgeDark;
        ctx.fillRect(px, py, s * 0.15, s);
      }
      if (e !== TILE.BRIDGE) {
        ctx.fillStyle = pal.bridgeDark;
        ctx.fillRect(px + s * 0.85, py, s * 0.15, s);
      }
    }
  }
}

// 물결·파도선·강 흐름 동적 애니메이션 (보이는 물 칸에만)
export function drawWaterOverlay(ctx, map, tx, ty, sx, sy, w, h, timeMs) {
  const code = readTile(map, tx, ty);
  if (!isWater(code)) return;

  const t = timeMs * 0.001;
  const phase = tx * 0.8 + ty * 1.1;

  if (code === TILE.SEA) {
    // 부드러운 물결 호
    const waveOffset = Math.sin(t * 1.6 + phase) * w * 0.14;
    if ((tx + ty) % 2 === 0) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = Math.max(1.2, w * 0.055);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx + w * 0.22 + waveOffset, sy + h * 0.48);
      ctx.quadraticCurveTo(sx + w * 0.5 + waveOffset, sy + h * 0.38, sx + w * 0.78 + waveOffset, sy + h * 0.48);
      ctx.stroke();
    }
    // 해변 파도선 (육지 쪽 경계에 하얀 거품선)
    const foam = (Math.sin(t * 2.1 + tx * 0.55) + 1) * 0.5;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.28 + foam * 0.34})`;
    const n = readTile(map, tx, ty - 1);
    const so = readTile(map, tx, ty + 1);
    const l = readTile(map, tx - 1, ty);
    const r = readTile(map, tx + 1, ty);
    if (!isWater(n)) {
      ctx.beginPath();
      ctx.ellipse(sx + w * 0.5, sy + h * (0.12 + foam * 0.12), w * 0.44, h * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!isWater(so)) {
      ctx.beginPath();
      ctx.ellipse(sx + w * 0.5, sy + h * (0.88 - foam * 0.12), w * 0.44, h * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!isWater(l)) {
      ctx.beginPath();
      ctx.ellipse(sx + w * (0.12 + foam * 0.1), sy + h * 0.5, w * 0.09, h * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!isWater(r)) {
      ctx.beginPath();
      ctx.ellipse(sx + w * (0.88 - foam * 0.1), sy + h * 0.5, w * 0.09, h * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (code === TILE.RIVER) {
    // 북→남 흐름 무늬
    const flow = ((t * 0.85 + tileHash(tx, ty, 7)) % 1);
    const fy = sy + flow * h;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = Math.max(1.2, w * 0.055);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx + w * 0.34, fy - h * 0.1);
    ctx.quadraticCurveTo(sx + w * 0.5, fy + h * 0.06, sx + w * 0.66, fy - h * 0.1);
    ctx.stroke();
    return;
  }

  if (code === TILE.POND) {
    const pulse = (t * 0.6 + tileHash(tx, ty, 9)) % 1;
    if ((tx + ty) % 3 === 0) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - pulse) * 0.42})`;
      ctx.lineWidth = Math.max(1, w * 0.04);
      ctx.beginPath();
      ctx.ellipse(sx + w * 0.5, sy + h * 0.5, w * (0.1 + pulse * 0.3), h * (0.06 + pulse * 0.18), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

// ==================== 실내 벽지(12종) & 바닥(12종) ====================

const DEFAULT_ROOM_STYLES = {
  home: { wallpaper: 'wall_01', floor: 'floor_01' },
  shop: { wallpaper: 'wall_06', floor: 'floor_02' },
  office: { wallpaper: 'wall_02', floor: 'floor_03' },
  museum: { wallpaper: 'wall_12', floor: 'floor_12' },
  villager: { wallpaper: 'wall_05', floor: 'floor_01' },
};

function drawWallpaperPattern(ctx, id, x, y, w, h, s) {
  switch (id) {
    case 'wall_02': { // 파스텔 초록 나뭇잎
      ctx.fillStyle = '#e5f2df';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#b9dcb0';
      for (let gx = x + s * 0.4; gx < x + w; gx += s * 0.9) {
        for (let gy = y + s * 0.4; gy < y + h; gy += s * 0.85) {
          ctx.beginPath();
          ctx.ellipse(gx, gy, s * 0.13, s * 0.07, -0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'wall_03': { // 하늘 구름
      ctx.fillStyle = '#cde8f7';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let gx = x + s * 0.8; gx < x + w; gx += s * 1.9) {
        const gy = y + h * 0.35 + ((Math.round(gx) % 2) * s * 0.35);
        ctx.beginPath();
        ctx.arc(gx, gy, s * 0.22, 0, Math.PI * 2);
        ctx.arc(gx + s * 0.2, gy - s * 0.05, s * 0.26, 0, Math.PI * 2);
        ctx.arc(gx + s * 0.42, gy, s * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'wall_04': { // 분홍 꽃무늬
      ctx.fillStyle = '#fdebf0';
      ctx.fillRect(x, y, w, h);
      for (let gx = x + s * 0.45; gx < x + w; gx += s * 0.95) {
        for (let gy = y + s * 0.45; gy < y + h; gy += s * 0.9) {
          ctx.fillStyle = '#f6b3c8';
          ctx.beginPath();
          ctx.arc(gx, gy, s * 0.11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffe285';
          ctx.beginPath();
          ctx.arc(gx, gy, s * 0.045, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'wall_05': { // 노랑 체크
      ctx.fillStyle = '#fff6d6';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = 'rgba(242, 206, 114, 0.28)';
      for (let gx = x; gx < x + w; gx += s * 0.6) ctx.fillRect(gx, y, s * 0.3, h);
      for (let gy = y; gy < y + h; gy += s * 0.6) ctx.fillRect(x, gy, w, s * 0.3);
      break;
    }
    case 'wall_06': { // 원목 패널
      ctx.fillStyle = '#e8cba0';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = 'rgba(148, 102, 58, 0.25)';
      ctx.lineWidth = Math.max(1, s * 0.03);
      for (let gx = x; gx < x + w; gx += s * 0.5) {
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx, y + h);
        ctx.stroke();
      }
      break;
    }
    case 'wall_07': { // 파스텔 벽돌
      ctx.fillStyle = '#ebd0c2';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = 'rgba(255, 248, 240, 0.65)';
      ctx.lineWidth = Math.max(1, s * 0.04);
      const bh = s * 0.38;
      let row = 0;
      for (let gy = y; gy < y + h; gy += bh) {
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.lineTo(x + w, gy);
        ctx.stroke();
        const off = (row % 2) * s * 0.4;
        for (let gx = x + off; gx < x + w; gx += s * 0.8) {
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx, Math.min(y + h, gy + bh));
          ctx.stroke();
        }
        row++;
      }
      break;
    }
    case 'wall_08': { // 밤하늘 별
      ctx.fillStyle = '#47557a';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#fce38a';
      for (let i = 0; i < 24; i++) {
        const sx = x + ((i * 73) % 97) / 97 * w;
        const sy = y + ((i * 41) % 83) / 83 * (h * 0.85);
        ctx.beginPath();
        ctx.arc(sx, sy, s * (i % 3 === 0 ? 0.07 : 0.045), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'wall_09': { // 민트 물결
      ctx.fillStyle = '#dff5ef';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#9dd8cb';
      ctx.lineWidth = Math.max(1.2, s * 0.04);
      for (let gy = y + s * 0.4; gy < y + h; gy += s * 0.55) {
        for (let gx = x; gx < x + w + s * 0.6; gx += s * 0.6) {
          ctx.beginPath();
          ctx.arc(gx, gy, s * 0.3, 0, Math.PI);
          ctx.stroke();
        }
      }
      break;
    }
    case 'wall_10': { // 라벤더 다이아
      ctx.fillStyle = '#efe7fa';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#d8c5f0';
      const step = s * 0.7;
      for (let gx = x; gx < x + w + step; gx += step) {
        for (let gy = y; gy < y + h + step; gy += step) {
          ctx.beginPath();
          ctx.moveTo(gx, gy - step * 0.25);
          ctx.lineTo(gx + step * 0.2, gy);
          ctx.lineTo(gx, gy + step * 0.25);
          ctx.lineTo(gx - step * 0.2, gy);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }
    case 'wall_11': { // 해변 줄무늬
      ctx.fillStyle = '#f5fbff';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#9bcde8';
      for (let gx = x; gx < x + w; gx += s * 0.9) {
        ctx.fillRect(gx, y, s * 0.45, h);
      }
      break;
    }
    case 'wall_12': { // 박물관 클래식
      ctx.fillStyle = '#f0e7d5';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#d9cab0';
      ctx.fillRect(x, y + h * 0.68, w, h * 0.32);
      ctx.strokeStyle = '#bfa988';
      ctx.lineWidth = Math.max(1.2, s * 0.04);
      for (let gx = x + s * 0.8; gx < x + w - s * 0.4; gx += s * 1.6) {
        ctx.beginPath();
        ctx.arc(gx, y + h * 0.38, s * 0.45, Math.PI, 0);
        ctx.stroke();
      }
      break;
    }
    case 'wall_01':
    default: { // 크림 세로 줄무늬
      ctx.fillStyle = '#fbf4e3';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#f1e4c8';
      for (let gx = x; gx < x + w; gx += s * 0.6) {
        ctx.fillRect(gx, y, s * 0.24, h);
      }
      break;
    }
  }
}

function drawFloorTile(ctx, id, tx, ty, px, py, s) {
  switch (id) {
    case 'floor_02': { // 진한 호두 마루
      ctx.fillStyle = (ty % 2 === 0) ? '#b78556' : '#ab794b';
      ctx.fillRect(px, py, s + 0.5, s + 0.5);
      ctx.strokeStyle = 'rgba(78, 48, 22, 0.24)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, s, s * 0.5);
      ctx.strokeRect(px, py + s * 0.5, s, s * 0.5);
      break;
    }
    case 'floor_03': { // 헤링본 마루
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#d8b282' : '#cca474';
      ctx.fillRect(px, py, s + 0.5, s + 0.5);
      ctx.strokeStyle = 'rgba(128, 86, 46, 0.24)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, py + s);
      ctx.lineTo(px + s, py);
      ctx.stroke();
      break;
    }
    case 'floor_04': { // 크림 타일
      ctx.fillStyle = '#f6eedc';
      ctx.fillRect(px, py, s + 0.5, s + 0.5);
      ctx.strokeStyle = '#dfd2b8';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 1, py + 1, s - 2, s - 2);
      break;
    }
    case 'floor_05': { // 체커 타일
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#f6f1e4' : '#cde0c9';
      ctx.fillRect(px, py, s + 0.5, s + 0.5);
      break;
    }
    case 'floor_06': { // 테라코타 타일
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#d99672' : '#cf8a66';
      ctx.fillRect(px, py, s + 0.5, s + 0.5);
      ctx.strokeStyle = 'rgba(255, 240, 225, 0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 1, py + 1, s - 2, s - 2);
      break;
    }
    case 'floor_07': { // 다다미
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#cfd99e' : '#c3cf91';
      ctx.fillRect(px, py, s + 0.5, s + 0.5);
      ctx.strokeStyle = '#7c8f58';
      ctx.lineWidth = Math.max(1.5, s * 0.06);
      ctx.strokeRect(px + 1, py + 1, s - 2, s - 2);
      break;
    }
    case 'floor_08': { // 파스텔 카펫
      ctx.fillStyle = '#f3d8cf';
      ctx.fillRect(px, py, s + 0.5, s + 0.5);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.arc(px + s * 0.35, py + s * 0.4, s * 0.06, 0, Math.PI * 2);
      ctx.arc(px + s * 0.72, py + s * 0.72, s * 0.05, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'floor_09': { // 조약돌 바닥
      ctx.fillStyle = '#d7ccb8';
      ctx.fillRect(px, py, s + 0.5, s + 0.5);
      ctx.fillStyle = '#ece4d4';
      ctx.beginPath();
      ctx.ellipse(px + s * 0.32, py + s * 0.34, s * 0.22, s * 0.17, 0.2, 0, Math.PI * 2);
      ctx.ellipse(px + s * 0.7, py + s * 0.68, s * 0.2, s * 0.16, -0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'floor_10': { // 모래 바닥
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#f3e1b3' : '#ecd6a0';
      ctx.fillRect(px, py, s + 0.5, s + 0.5);
      if (tileHash(tx, ty, 12) > 0.78) {
        ctx.fillStyle = '#fff5e4';
        ctx.beginPath();
        ctx.arc(px + s * 0.5, py + s * 0.5, s * 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'floor_11': { // 실내 초원
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#97d387' : '#8ac87b';
      ctx.fillRect(px, py, s + 0.5, s + 0.5);
      break;
    }
    case 'floor_12': { // 대리석
      ctx.fillStyle = '#eef0f2';
      ctx.fillRect(px, py, s + 0.5, s + 0.5);
      ctx.strokeStyle = 'rgba(166, 176, 188, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, s, s);
      if ((tx + ty) % 3 === 0) {
        ctx.beginPath();
        ctx.moveTo(px + s * 0.15, py + s * 0.2);
        ctx.quadraticCurveTo(px + s * 0.5, py + s * 0.45, px + s * 0.85, py + s * 0.8);
        ctx.stroke();
      }
      break;
    }
    case 'floor_01':
    default: { // 밝은 원목 마루
      ctx.fillStyle = (ty % 2 === 0) ? '#e3c396' : '#dab788';
      ctx.fillRect(px, py, s + 0.5, s + 0.5);
      ctx.strokeStyle = 'rgba(138, 98, 56, 0.2)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, s, s * 0.5);
      ctx.strokeRect(px, py + s * 0.5, s, s * 0.5);
      break;
    }
  }
}

export function drawRoom(ctx, room, originX, originY, s, light = 1) {
  const rw = room.w || 6;
  const rh = room.h || 6;
  const defaults = DEFAULT_ROOM_STYLES[room.kind] || DEFAULT_ROOM_STYLES.home;
  const wallId = room.wallpaper || defaults.wallpaper;
  const floorId = room.floor || defaults.floor;

  const wallH = s * 2.3;
  const roomW = rw * s;
  const roomH = rh * s;

  // 방 바깥 배경 그림자
  ctx.fillStyle = 'rgba(42, 30, 20, 0.28)';
  roundRectPath(ctx, originX - s * 0.25, originY - wallH - s * 0.2, roomW + s * 0.5, wallH + roomH + s * 0.45, s * 0.32);
  ctx.fill();

  // 뒷벽
  ctx.save();
  roundRectPath(ctx, originX, originY - wallH, roomW, wallH, s * 0.18);
  ctx.clip();
  drawWallpaperPattern(ctx, wallId, originX, originY - wallH, roomW, wallH, s);
  ctx.restore();

  // 벽 상단 몰딩 & 하단 걸레받이
  ctx.fillStyle = '#8b6848';
  ctx.fillRect(originX, originY - wallH, roomW, s * 0.16);
  ctx.fillStyle = '#c8a77d';
  ctx.fillRect(originX, originY - s * 0.18, roomW, s * 0.18);

  // 뒷벽 창문 (바깥 빛 반영)
  const skyColor = light > 0.72 ? '#a9dff7' : light > 0.5 ? '#f2a674' : '#2d3b66';
  const winW = s * 1.15;
  const winH = s * 1.15;
  const winPositions = rw >= 6 ? [originX + roomW * 0.24 - winW / 2, originX + roomW * 0.76 - winW / 2] : [originX + roomW * 0.5 - winW / 2];
  for (const wx of winPositions) {
    const wy = originY - wallH * 0.74;
    ctx.fillStyle = '#fff8eb';
    roundRectPath(ctx, wx - 4, wy - 4, winW + 8, winH + 8, 8);
    ctx.fill();
    ctx.fillStyle = skyColor;
    roundRectPath(ctx, wx, wy, winW, winH, 5);
    ctx.fill();
    // 창살
    ctx.fillStyle = '#fff8eb';
    ctx.fillRect(wx + winW / 2 - 2, wy, 4, winH);
    ctx.fillRect(wx, wy + winH / 2 - 2, winW, 4);
  }

  // 바닥 격자
  for (let ty = 0; ty < rh; ty++) {
    for (let tx = 0; tx < rw; tx++) {
      drawFloorTile(ctx, floorId, tx, ty, originX + tx * s, originY + ty * s, s);
    }
  }

  // 가구 배치용 연한 격자선 (집 꾸미기 가독성)
  ctx.strokeStyle = 'rgba(94, 68, 48, 0.08)';
  ctx.lineWidth = 1;
  for (let tx = 1; tx < rw; tx++) {
    ctx.beginPath();
    ctx.moveTo(originX + tx * s, originY);
    ctx.lineTo(originX + tx * s, originY + roomH);
    ctx.stroke();
  }
  for (let ty = 1; ty < rh; ty++) {
    ctx.beginPath();
    ctx.moveTo(originX, originY + ty * s);
    ctx.lineTo(originX + roomW, originY + ty * s);
    ctx.stroke();
  }

  // 방 테두리 & 출구 매트
  ctx.strokeStyle = '#7a593c';
  ctx.lineWidth = Math.max(2, s * 0.08);
  roundRectPath(ctx, originX, originY - wallH, roomW, wallH + roomH, s * 0.16);
  ctx.stroke();

  const matW = s * 1.2;
  const matH = s * 0.42;
  ctx.fillStyle = '#cf7f5d';
  roundRectPath(ctx, originX + roomW / 2 - matW / 2, originY + roomH - matH * 0.85, matW, matH, 8);
  ctx.fill();
  ctx.strokeStyle = '#fff4e0';
  ctx.lineWidth = 2;
  roundRectPath(ctx, originX + roomW / 2 - matW / 2 + 4, originY + roomH - matH * 0.85 + 4, matW - 8, matH - 8, 5);
  ctx.stroke();
}
