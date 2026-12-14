// 2.5D Canvas 렌더러 (DESIGN 6, 8.5)
// createRenderer(canvas) -> { resize(), draw(view, timeMs), screenToTile(px, py, view), tileSize, invalidateChunks() }

import { TILE, drawStaticTile, drawWaterOverlay, drawRoom, isWater, readTile } from './tiles.js';
import { drawHighlight, drawFishShadow, drawBobber, drawWeather, drawLighting } from './effects.js';
import { drawSprite as defaultDrawSprite } from './sprites.js';

const CHUNK_SIZE = 16;
export const INTERIOR_WALL_TILES = 2.3;
export const MIN_INTERIOR_TILE = 28;
export const MAX_INTERIOR_TILE = 92;

// 실내 방 크기에 맞춰 칸 크기(px)를 계산한다 (짧은 변의 약 85% 채움, 상하 여백 고려)
export function computeInteriorTileSize({
  width = 390,
  height = 844,
  roomW = 6,
  roomH = 6,
  topInset = 0,
  bottomInset = 0,
} = {}) {
  const safeW = Math.max(120, Number(width) || 390);
  const safeH = Math.max(120, Number(height) || 844);
  const rw = Math.max(1, Number(roomW) || 6);
  const rh = Math.max(1, Number(roomH) || 6);
  const top = Math.max(0, Number(topInset) || 0);
  const bottom = Math.max(0, Number(bottomInset) || 0);

  const shortSide = Math.min(safeW, safeH);
  const compactH = safeH <= 460;
  const availW = Math.max(120, safeW - 16);
  const availH = Math.max(120, safeH - top - bottom - (compactH ? 6 : 14));

  const byShortSide = (shortSide * 0.86) / rw;
  const byAvailW = availW / (rw + 0.4);
  const byAvailH = availH / (rh + INTERIOR_WALL_TILES + (compactH ? 0.15 : 0.45));

  const raw = Math.floor(Math.min(byShortSide, byAvailW, byAvailH));
  return Math.max(MIN_INTERIOR_TILE, Math.min(MAX_INTERIOR_TILE, raw));
}

// 실내 배치(칸 크기·카메라·화면 원점)를 계산하는 순수 함수 — 그리기와 탭 변환이 공용으로 쓴다.
export function computeInteriorLayout({
  width = 390,
  height = 844,
  room = { w: 6, h: 6, kind: 'home' },
  camera = null,
  topInset = 0,
  bottomInset = 0,
} = {}) {
  const safeW = Math.max(120, Number(width) || 390);
  const safeH = Math.max(120, Number(height) || 844);
  const rw = Math.max(1, Number(room?.w) || 6);
  const rh = Math.max(1, Number(room?.h) || 6);
  const top = Math.max(0, Number(topInset) || 0);
  const bottom = Math.max(0, Number(bottomInset) || 0);

  const s = computeInteriorTileSize({
    width: safeW,
    height: safeH,
    roomW: rw,
    roomH: rh,
    topInset: top,
    bottomInset: bottom,
  });

  const availH = Math.max(1, safeH - top - bottom);
  const totalW = rw * s;
  const totalH = (rh + INTERIOR_WALL_TILES) * s;
  const screenCenterX = safeW * 0.5;
  const screenCenterY = top + availH * 0.5;

  let camX = camera?.x ?? rw * 0.5;
  if (totalW <= safeW) {
    camX = rw * 0.5;
  } else {
    const halfVisW = safeW / (2 * s);
    camX = Math.max(halfVisW, Math.min(rw - halfVisW, camX));
  }

  let camY;
  if (totalH <= availH) {
    camY = (rh - INTERIOR_WALL_TILES) * 0.5;
  } else {
    const rawCamY = camera?.y ?? rh * 0.5;
    const minCamY = -INTERIOR_WALL_TILES + availH / (2 * s);
    const maxCamY = rh - availH / (2 * s);
    camY = Math.max(minCamY, Math.min(maxCamY, rawCamY));
  }

  return {
    s,
    tileSize: s,
    roomW: rw,
    roomH: rh,
    wallTiles: INTERIOR_WALL_TILES,
    topInset: top,
    bottomInset: bottom,
    availH,
    camX,
    camY,
    screenCenterX,
    screenCenterY,
    originX: screenCenterX - camX * s,
    originY: screenCenterY - camY * s,
  };
}

export function interiorTileToScreen(wx, wy, layout) {
  return {
    x: layout.originX + wx * layout.s,
    y: layout.originY + wy * layout.s,
  };
}

export function interiorScreenToTile(px, py, layout) {
  return {
    x: (px - layout.originX) / layout.s,
    y: (py - layout.originY) / layout.s,
  };
}

function spriteFootprint(sp) {
  if (sp?.kind !== 'furniture' || !Array.isArray(sp.size)) return { w: 1, h: 1 };
  const rot = ((sp.rot ?? 0) % 2 + 2) % 2;
  const w = Math.max(1, Number(rot ? sp.size[1] : sp.size[0]) || 1);
  const h = Math.max(1, Number(rot ? sp.size[0] : sp.size[1]) || 1);
  return { w, h };
}

function makeOffscreen(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function createRenderer(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  let drawSpriteFn = opts.drawSprite || defaultDrawSprite;

  let cssW = 390;
  let cssH = 844;
  let dpr = 1;
  let tileSize = 38;
  let customInsets = null;
  let lastInterior = null;

  function setInsets(insets) {
    lastInterior = null;
    if (!insets) {
      customInsets = null;
      return;
    }
    customInsets = {
      top: Math.max(0, Number(insets.top) || 0),
      bottom: Math.max(0, Number(insets.bottom) || 0),
    };
  }

  function resolveInsets(view) {
    if (view?.insets) {
      return {
        top: Math.max(0, Number(view.insets.top) || 0),
        bottom: Math.max(0, Number(view.insets.bottom) || 0),
      };
    }
    if (customInsets) return customInsets;

    const isDecorate = Boolean(view?.decorate);
    const compactH = cssH <= 460;
    let top = compactH ? 34 : 84;
    let bottom = isDecorate
      ? (compactH ? 106 : (cssW <= 340 ? 196 : 156))
      : (compactH ? 6 : 16);

    if (typeof document !== 'undefined') {
      const cRect = canvas?.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
      const cTop = cRect?.top ?? 0;
      const cBottom = (cRect && cRect.height > 0) ? cRect.bottom : (cTop + cssH);

      const rootStyle = typeof getComputedStyle === 'function' ? getComputedStyle(document.documentElement) : null;
      const cssTop = parseFloat(rootStyle?.getPropertyValue('--mg-inset-top') || '') || 0;
      const cssBottom = parseFloat(rootStyle?.getPropertyValue('--mg-inset-bottom') || '') || 0;

      const hudEl = document.querySelector?.('.mg-hud');
      if (hudEl && hudEl.style?.display !== 'none') {
        const hRect = hudEl.getBoundingClientRect?.();
        if (hRect && hRect.height > 0) {
          top = Math.max(cssTop, Math.round(hRect.bottom - cTop) + (compactH ? 4 : 8));
        }
      } else if (cssTop > 0) {
        top = cssTop;
      }

      const dockEl = document.querySelector?.('.mgs-decorate-dock');
      if (dockEl) {
        const dRect = dockEl.getBoundingClientRect?.();
        if (dRect && dRect.height > 0) {
          bottom = Math.max(compactH ? 6 : 16, cssBottom, Math.round(cBottom - dRect.top) + (compactH ? 6 : 8));
        }
      } else if (cssBottom > 0) {
        bottom = Math.max(bottom, cssBottom);
      }
    }

    return { top, bottom };
  }

  // 정적 지형 16×16 덩어리 캐시
  const chunkCache = new Map();
  let cachedMapRef = null;
  let cachedSeason = null;
  let cachedTileSize = 0;

  function releaseChunk(chunk) {
    // iOS에서 사용하지 않는 캔버스의 픽셀 버퍼를 바로 반납한다.
    chunk.canvas.width = chunk.canvas.height = 1;
  }
  function invalidateChunks() {
    for (const chunk of chunkCache.values()) releaseChunk(chunk);
    chunkCache.clear();
  }

  function resize() {
    lastInterior = null;
    const hasWin = typeof window !== 'undefined';
    const rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { width: 390, height: 844 };
    cssW = Math.max(1, Math.round(rect.width || (hasWin ? window.innerWidth : 390) || 390));
    cssH = Math.max(1, Math.round(rect.height || (hasWin ? window.innerHeight : 844) || 844));
    dpr = Math.min(2, (hasWin ? window.devicePixelRatio : 1) || 1);

    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);

    // 화면 짧은 변 기준으로 약 11칸이 보이게 자동 조절 (DESIGN 6절)
    const shortSide = Math.min(cssW, cssH);
    const nextTile = Math.max(28, Math.min(68, Math.round(shortSide / 10.5)));
    if (nextTile !== tileSize) {
      tileSize = nextTile;
      invalidateChunks();
    }
    return { width: cssW, height: cssH, tileSize, dpr };
  }

  function syncCanvasSize() {
    if (!canvas?.getBoundingClientRect) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect || !(rect.width > 0) || !(rect.height > 0)) return;
    const nextW = Math.max(1, Math.round(rect.width));
    const nextH = Math.max(1, Math.round(rect.height));
    const nextDpr = Math.min(2, (typeof window !== 'undefined' ? window.devicePixelRatio : 1) || 1);
    if (nextW !== cssW || nextH !== cssH || nextDpr !== dpr) {
      resize();
    }
  }

  resize();

  // 굴러가는 통나무 투영 (view.curve)
  function curveMetrics(dy, halfH, useCurve) {
    if (!useCurve) return { scale: 1, yFactor: 1 };
    const ny = Math.max(-1.45, Math.min(1.45, (dy * tileSize) / Math.max(1, halfH)));
    const scale = 1 + 0.08 * ny - 0.055 * ny * ny;
    const yFactor = 1 - 0.045 * Math.abs(ny);
    return { scale, yFactor };
  }

  function getInteriorMetrics(view) {
    const room = view?.room || { w: 6, h: 6, kind: 'home' };
    const insets = resolveInsets(view);
    return computeInteriorLayout({
      width: cssW,
      height: cssH,
      room,
      camera: view?.camera,
      topInset: insets.top,
      bottomInset: insets.bottom,
    });
  }

  function project(wx, wy, view, interiorMetrics = null) {
    if (view?.scene === 'interior') {
      const m = interiorMetrics || (lastInterior?.view === view ? lastInterior.layout : getInteriorMetrics(view));
      const p = interiorTileToScreen(wx, wy, m);
      return { x: p.x, y: p.y, scale: 1 };
    }
    const halfW = cssW * 0.5;
    const halfH = cssH * 0.5;
    const camX = view?.camera?.x ?? 0;
    const camY = view?.camera?.y ?? 0;
    const useCurve = Boolean(view?.curve);
    const dx = wx - camX;
    const dy = wy - camY;
    const { scale, yFactor } = curveMetrics(dy, halfH, useCurve);
    return {
      x: halfW + dx * tileSize * scale,
      y: halfH + dy * tileSize * yFactor,
      scale,
    };
  }

  function toCanvasCoords(px, py) {
    const rect = canvas?.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
    if (rect && rect.width > 0 && rect.height > 0 && (Math.abs(rect.width - cssW) > 0.5 || Math.abs(rect.height - cssH) > 0.5)) {
      return {
        x: px * (cssW / rect.width),
        y: py * (cssH / rect.height),
      };
    }
    return { x: px, y: py };
  }

  function screenToTile(px, py, view) {
    const pt = toCanvasCoords(px, py);
    if (view?.scene === 'interior') {
      const m = (lastInterior?.view === view && !view?.insets && !customInsets)
        ? lastInterior.layout
        : getInteriorMetrics(view);
      return interiorScreenToTile(pt.x, pt.y, m);
    }
    const halfW = cssW * 0.5;
    const halfH = cssH * 0.5;
    const camX = view?.camera?.x ?? 0;
    const camY = view?.camera?.y ?? 0;
    const useCurve = Boolean(view?.curve);

    if (!useCurve) {
      return {
        x: camX + (pt.x - halfW) / tileSize,
        y: camY + (pt.y - halfH) / tileSize,
      };
    }

    // 고정점 반복으로 dy 역산 (4회면 오차 < 0.0005칸)
    let dy = (pt.y - halfH) / tileSize;
    for (let i = 0; i < 4; i++) {
      const { yFactor } = curveMetrics(dy, halfH, true);
      dy = (pt.y - halfH) / (tileSize * yFactor);
    }
    const { scale } = curveMetrics(dy, halfH, true);
    const dx = (pt.x - halfW) / (tileSize * scale);
    return { x: camX + dx, y: camY + dy };
  }

  function tileToScreen(wx, wy, view) {
    const p = project(wx, wy, view);
    const rect = canvas?.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
    if (rect && rect.width > 0 && rect.height > 0 && (Math.abs(rect.width - cssW) > 0.5 || Math.abs(rect.height - cssH) > 0.5)) {
      return { x: p.x * (rect.width / cssW), y: p.y * (rect.height / cssH) };
    }
    return { x: p.x, y: p.y };
  }

  function getChunk(map, cx, cy, season) {
    if (map !== cachedMapRef || season !== cachedSeason || tileSize !== cachedTileSize) {
      invalidateChunks();
      cachedMapRef = map;
      cachedSeason = season;
      cachedTileSize = tileSize;
    }
    const key = `${cx},${cy}`;
    let chunk = chunkCache.get(key);
    if (chunk) {
      chunkCache.delete(key);
      chunkCache.set(key, chunk);
      return chunk;
    }

    const pxSize = CHUNK_SIZE * tileSize;
    // 현재 화면에 필요한 덩어리를 담되, 지나온 섬 전체를 계속 쌓아 두지 않는다.
    const cap = Math.max(12, (Math.ceil(cssW * 1.5 / pxSize) + 2) * (Math.ceil(cssH * 1.5 / pxSize) + 2));
    if (chunkCache.size >= cap) {
      const oldest = chunkCache.keys().next().value;
      releaseChunk(chunkCache.get(oldest));
      chunkCache.delete(oldest);
    }
    const off = makeOffscreen(pxSize, pxSize);
    const octx = off.getContext('2d');
    const baseTx = cx * CHUNK_SIZE;
    const baseTy = cy * CHUNK_SIZE;

    for (let ly = 0; ly < CHUNK_SIZE; ly++) {
      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        drawStaticTile(octx, map, baseTx + lx, baseTy + ly, lx * tileSize, ly * tileSize, tileSize, season);
      }
    }

    chunk = { canvas: off, baseTx, baseTy };
    chunkCache.set(key, chunk);
    return chunk;
  }

  function drawIslandTerrain(view, timeMs) {
    const map = view.map;
    if (!map) return;

    const season = view.season || 'spring';
    const useCurve = Boolean(view.curve);
    const camX = view.camera?.x ?? map.w * 0.5;
    const camY = view.camera?.y ?? map.h * 0.5;

    const visHalfCols = Math.ceil(cssW / (tileSize * 1.4)) + 3;
    const visHalfRows = Math.ceil(cssH / (tileSize * 1.4)) + 3;

    const minTx = Math.floor(camX - visHalfCols);
    const maxTx = Math.ceil(camX + visHalfCols);
    const minTy = Math.floor(camY - visHalfRows);
    const maxTy = Math.ceil(camY + visHalfRows);

    const minCx = Math.floor(minTx / CHUNK_SIZE);
    const maxCx = Math.floor(maxTx / CHUNK_SIZE);
    const minCy = Math.floor(minTy / CHUNK_SIZE);
    const maxCy = Math.floor(maxTy / CHUNK_SIZE);

    // 1. 정적 땅 덩어리 그리기
    if (!useCurve) {
      for (let cy = minCy; cy <= maxCy; cy++) {
        for (let cx = minCx; cx <= maxCx; cx++) {
          const chunk = getChunk(map, cx, cy, season);
          const p = project(chunk.baseTx, chunk.baseTy, view);
          ctx.drawImage(chunk.canvas, p.x, p.y);
        }
      }
    } else {
      // 행 단위로 덩어리 슬라이스를 투영해 굴러가는 통나무 효과 구현
      for (let ty = minTy; ty <= maxTy; ty++) {
        const cy = Math.floor(ty / CHUNK_SIZE);
        const ly = ((ty % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
        const pTop = project(0, ty, view);
        const pBot = project(0, ty + 1, view);
        const rowH = Math.max(1, pBot.y - pTop.y + 0.8);

        for (let cx = minCx; cx <= maxCx; cx++) {
          const chunk = getChunk(map, cx, cy, season);
          const pLeft = project(chunk.baseTx, ty + 0.5, view);
          const pRight = project(chunk.baseTx + CHUNK_SIZE, ty + 0.5, view);
          ctx.drawImage(
            chunk.canvas,
            0, ly * tileSize, CHUNK_SIZE * tileSize, tileSize,
            pLeft.x, pTop.y, (pRight.x - pLeft.x) + 0.8, rowH,
          );
        }
      }
    }

    // 2. 물결·파도선·강 흐름 동적 오버레이 (화면 안 물 칸만)
    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        const code = readTile(map, tx, ty);
        if (!isWater(code)) continue;
        const p0 = project(tx, ty, view);
        const p1 = project(tx + 1, ty + 1, view);
        drawWaterOverlay(ctx, map, tx, ty, p0.x, p0.y, p1.x - p0.x, p1.y - p0.y, timeMs);
      }
    }
  }

  function drawInteriorBase(view, interiorMetrics) {
    const room = view.room || { w: 6, h: 6, kind: 'home' };
    // 실내 배경: 검정 대신 부드러운 따뜻한 갈색·크림 톤
    if (typeof ctx.createLinearGradient === 'function') {
      const grad = ctx.createLinearGradient(0, 0, 0, cssH);
      grad.addColorStop(0, '#6e5744');
      grad.addColorStop(0.55, '#594434');
      grad.addColorStop(1, '#483629');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = '#594434';
    }
    ctx.fillRect(0, 0, cssW, cssH);

    const p0 = project(0, 0, view, interiorMetrics);
    drawRoom(ctx, room, p0.x, p0.y, interiorMetrics.s, view.light ?? 1);
  }

  function draw(view, timeMs = 0) {
    if (!ctx || !view) return;
    syncCanvasSize();
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isInterior = view.scene === 'interior';
    const interiorMetrics = isInterior ? getInteriorMetrics(view) : null;
    lastInterior = isInterior ? { view, layout: interiorMetrics } : null;
    const activeTileSize = isInterior ? interiorMetrics.s : tileSize;

    if (isInterior) {
      drawInteriorBase(view, interiorMetrics);
    } else {
      ctx.fillStyle = '#58a8c9';
      ctx.fillRect(0, 0, cssW, cssH);
      drawIslandTerrain(view, timeMs);
    }

    // 상호작용 대상 강조 (땅 위, 물체 아래)
    if (view.highlight) {
      const fp = spriteFootprint(view.highlight);
      const hp = project(view.highlight.x + fp.w * 0.5, view.highlight.y + fp.h * 0.5, view, interiorMetrics);
      drawHighlight(ctx, hp.x, hp.y, activeTileSize * hp.scale, timeMs, fp.w, fp.h);
    }

    // 물고기 그림자 (view.shadows)
    if (!isInterior && Array.isArray(view.shadows)) {
      for (let i = 0; i < view.shadows.length; i++) {
        const sh = view.shadows[i];
        const p = project(sh.x + 0.5, sh.y + 0.5, view);
        if (p.x < -tileSize * 2 || p.x > cssW + tileSize * 2 || p.y < -tileSize * 2 || p.y > cssH + tileSize * 2) continue;
        drawFishShadow(ctx, p.x, p.y, tileSize * p.scale, sh.size, timeMs, i + sh.x * 3 + sh.y * 7);
      }
    }

    // 낚시 찌
    if (!isInterior && view.bobber) {
      const bp = project(view.bobber.x + 0.5, view.bobber.y + 0.5, view);
      drawBobber(ctx, bp.x, bp.y, tileSize * bp.scale, view.bobber.state, timeMs);
    }

    // 스프라이트 깊이 정렬 (y 오름차순, 바닥 깔개/구멍/화석자리는 같은 y에서 먼저)
    const groundKinds = new Set(['hole', 'digSpot', 'shell', 'weed', 'flower', 'fishShadow']);
    const sprites = Array.isArray(view.sprites) ? [...view.sprites] : [];
    sprites.sort((a, b) => {
      const ay = (a.y ?? 0) + (a.sortOffset ?? 0);
      const by = (b.y ?? 0) + (b.sortOffset ?? 0);
      if (Math.abs(ay - by) > 0.001) return ay - by;
      const ag = groundKinds.has(a.kind) ? 0 : 1;
      const bg = groundKinds.has(b.kind) ? 0 : 1;
      return ag - bg;
    });

    const lights = [];
    const lightLevel = view.light ?? 1;

    for (let i = 0; i < sprites.length; i++) {
      const sp = sprites[i];
      const fp = spriteFootprint(sp);
      const p = project((sp.x ?? 0) + fp.w * 0.5, (sp.y ?? 0) + fp.h * 0.5, view, interiorMetrics);
      const s = activeTileSize * p.scale;
      // 화면 밖 컬링 (건물은 크므로 여유 4칸)
      const margin = sp.kind === 'building' ? s * 5 : s * 2.6;
      if (p.x < -margin || p.x > cssW + margin || p.y < -margin || p.y > cssH + margin) continue;

      if (sp.kind === 'fishShadow') {
        drawFishShadow(ctx, p.x, p.y, s, sp.size, timeMs, i + (sp.x ?? 0));
        continue;
      }

      drawSpriteFn(ctx, sp, p.x, p.y, s, { timeMs, season: view.season || 'spring', light: lightLevel });

      // 밤 불빛 수집
      if (!isInterior && lightLevel < 0.78) {
        if (sp.kind === 'lamp') {
          lights.push({ x: p.x, y: p.y - s * 1.15, r: s * 2.8, intensity: 0.7 });
        } else if (sp.kind === 'building') {
          lights.push({ x: p.x, y: p.y - s * 0.7, r: s * 3.1, intensity: 0.48 });
        } else if (sp.kind === 'player') {
          lights.push({ x: p.x, y: p.y - s * 0.4, r: s * 2.0, intensity: 0.22 });
        }
      }
    }

    // 바깥 날씨·조명 덮개
    if (!isInterior) {
      drawWeather(ctx, cssW, cssH, view.weather, timeMs);
      drawLighting(ctx, cssW, cssH, lightLevel, lights);
    }
    // 길 안내가 켜진 동안만 조명 위에 점선을 표시한다.
    if (!isInterior && view.path?.length) {
      ctx.save();
      for (let i=1; i<view.path.length; i++) {
        const tile = view.path[i];
        const pt = project(tile.x+.5, tile.y+.5, view);
        if (pt.x < 0 || pt.x > cssW || pt.y < 0 || pt.y > cssH) continue;
        const last = i === view.path.length-1;
        const r = tileSize * pt.scale * (last ? .23 : .114);
        ctx.lineWidth = Math.max(1.5, r*.4);
        ctx.strokeStyle = '#307463';
        ctx.fillStyle = last ? '#ffc756' : '#fff7c1';
        ctx.beginPath();
        ctx.arc(pt.x,pt.y,r,0,Math.PI*2);
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  return {
    resize,
    draw,
    screenToTile,
    tileToScreen,
    invalidateChunks,
    setInsets,
    getInsets: (view) => resolveInsets(view),
    getInteriorLayout: (view) => getInteriorMetrics(view),
    setDrawSprite(fn) { drawSpriteFn = fn || defaultDrawSprite; },
    get tileSize() { return tileSize; },
  };
}
