// 섬 지도 화면 (T-015) — 칸을 작은 점으로 표시, 건물 아이콘, 내 위치 깜빡임

import { walkingPath } from '../../game/route.js';
import { VILLAGERS } from '../../data/villagers.js';
import { season as getSeasonOfDate } from '../../core/clock.js';
import { el, getNow, openScreenPanel } from './common.js';

const VILLAGER_NAME_MAP = Object.freeze(Object.fromEntries(VILLAGERS.map((v) => [v.id, v.name])));

const SEASON_TILE_COLORS = Object.freeze({
  spring: ['#5da9d4', '#f0dca8', '#7cc576', '#4a9ec9', '#5aaed6', '#d8c49a', '#b68553', '#dfd0b0', '#7c838a'],
  summer: ['#4d9ec9', '#efd79e', '#65b461', '#3f93be', '#4ea5ce', '#d8c49a', '#b68553', '#dfd0b0', '#7c838a'],
  autumn: ['#589cc4', '#e8d09b', '#c6a25a', '#4a93ba', '#5aa2c7', '#d2bc93', '#a67546', '#d9c8a8', '#7c838a'],
  winter: ['#5a8fb8', '#e2d7be', '#e4edf0', '#4d82ad', '#6298bf', '#cbc5b8', '#a17750', '#d6d4cc', '#757f87'],
});

const BUILDING_STYLES = Object.freeze({
  home: { color: '#eb6c5e', label: '내 집' },
  office: { color: '#f2b84b', label: '마을 사무소' },
  shop: { color: '#e6863c', label: '솔방울상회' },
  museum: { color: '#6199d6', label: '박물관' },
  villager: { color: '#b482c9', label: '주민 집' },
});

const SEASON_KO = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' };
const WEATHER_KO = { sunny: '맑음', cloudy: '흐림', rain: '비', snow: '눈' };

// 순수 도우미: 현재 장면(실외/실내)을 기준으로 지도 위 플레이어 위치 해석
export function resolvePlayerMapPos(state) {
  const p = state?.player;
  const world = state?.world;
  if (!p || !world) return { x: 0, y: 0, label: '몽글섬' };

  const scene = p.scene || 'island';
  if (scene === 'island') {
    return { x: p.x, y: p.y, label: '섬 바깥' };
  }

  const building = (world.buildings || []).find((b) => b.scene === scene || b.id === scene);
  if (building) {
    let label = BUILDING_STYLES[building.id]?.label || '실내';
    if (scene.startsWith('villager:')) {
      const vid = scene.slice('villager:'.length);
      label = `${VILLAGER_NAME_MAP[vid] || vid}의 집`;
    }
    return {
      x: building.x + building.w / 2,
      y: building.y + building.h / 2,
      label: `${label} 안`,
    };
  }

  return { x: p.x, y: p.y, label: scene };
}

export function open(ctx) {
  let blinkTimer = null;
  let blinkOn = true;
  let release = () => {};

  function stopBlink() {
    if (blinkTimer !== null) {
      clearInterval(blinkTimer);
      blinkTimer = null;
    }
  }

  return openScreenPanel(ctx, {
    title: '섬 지도',
    onClose() { stopBlink(); release(); },
    onRender(body, {close}) {
      stopBlink();
      release();
      const { state, core } = ctx;
      const world = state.world;
      const now = getNow(ctx);
      const seasonKey = core?.clock?.season ? core.clock.season(now) : getSeasonOfDate(now);
      const weatherKey = state.day?.weather || 'sunny';
      const playerPos = resolvePlayerMapPos(state);

      const topBar = el('div', 'mgs-top-bar');
      topBar.append(
        el('span', 'mgs-badge-val', `현재 위치: ${playerPos.label}`),
        el('span', 'mgs-sub-count', `${SEASON_KO[seasonKey] || seasonKey} · ${WEATHER_KO[weatherKey] || weatherKey}`),
      );
      body.appendChild(topBar);

      const wrap = el('div', 'mgs-map-wrap');
      const canvas = document.createElement('canvas');
      canvas.className = 'mgs-map-canvas';
      const scale = 5;
      canvas.width = world.w * scale;
      canvas.height = world.h * scale;
      canvas.setAttribute('aria-label', '몽글섬 전체 지도');

      // 정적 지형 + 건물 오프스크린 캐시(깜빡임마다 타일 4608칸 다시 그리지 않게)
      const baseCanvas = document.createElement('canvas');
      baseCanvas.width = canvas.width;
      baseCanvas.height = canvas.height;
      drawBaseMap(baseCanvas, world, seasonKey, scale);

      release = () => {
        canvas.width = canvas.height = baseCanvas.width = baseCanvas.height = 1;
      };
      const panel = el('div','mg-directions');
      const pick = el('select','mg-input');
      pick.setAttribute('aria-label','길 안내 목적지');
      const option = (id,name) => {
        const node = el('option','',name);
        node.value = id;
        pick.append(node);
      };
      const labelFor = b => BUILDING_STYLES[b.id]?.label || VILLAGER_NAME_MAP[b.scene.slice(9)]+'의 집';
      option('','목적지 선택');
      for (const b of world.buildings) option(b.id,labelFor(b));
      const go = el('button','mgs-btn primary','길 안내');
      go.type = 'button';
      const info = el('div','mgs-row-sub');
      info.setAttribute('role','status');
      panel.append(pick,go,info);
      let selected, path = [];
      function choose(id) {
        pick.value = id;
        selected = world.buildings.find(b=>b.id===id);
        path = selected ? walkingPath(state,selected) : [];
        const current = selected && selected.id === ctx.game.route?.building.id;
        go.textContent = current ? '안내 끄기' : '길 안내';
        go.disabled = !current && path.length < 2;
        info.textContent = !selected ? '건물 그림을 누르거나 목록에서 골라 보세요.' :
          path.length === 0 ? '입구까지 갈 수 있는 길이 없어요.' :
          path.length === 1 ? '지금 이 건물에 있어요.' :
          (state.player.scene === 'island' ? '여기서 ' : '밖으로 나가면 ') + (path.length-1)+'칸 · 바닥의 점을 따라가세요.';
        if (selected?.id === 'shop' && !core.economy.isShopOpen(now)) info.textContent += ' 지금은 닫혀 있어요. (8~22시 영업)';
        drawFrame();
      }
      pick.addEventListener('change', () => choose(pick.value));
      go.addEventListener('click', () => {
        if (!selected) return;
        if (selected.id === ctx.game.route?.building.id) ctx.game.stopRoute();
        else if (path.length > 1) ctx.game.guideTo(selected,labelFor(selected),path);
        close();
      });
      canvas.addEventListener('click', e => {
        const r = canvas.getBoundingClientRect();
        const x = (e.clientX-r.left)/r.width * world.w;
        const y = (e.clientY-r.top)/r.height * world.h;
        const distance = b => Math.hypot(x-b.x-b.w/2, y-b.y-b.h/2);
        const nearest = [...world.buildings].sort((a,b)=>distance(a)-distance(b))[0];
        if (distance(nearest) < 5) choose(nearest.id);
      });
      function drawFrame() {
        const c = canvas.getContext('2d');
        if (!c) return;
        c.clearRect(0, 0, canvas.width, canvas.height);
        c.drawImage(baseCanvas, 0, 0);

        if (selected) {
          c.save();
          c.lineJoin = 'round';
          c.beginPath();
          path.forEach((p,i) => {
            const x = (p.x+.5)*scale, y = (p.y+.5)*scale;
            if (i) c.lineTo(x,y); else c.moveTo(x,y);
          });
          c.strokeStyle = '#25584e'; c.lineWidth = 5; c.stroke();
          c.strokeStyle = '#fff8ac'; c.lineWidth = 2.5; c.stroke();
          c.beginPath();
          c.arc((selected.x+selected.w/2)*scale,(selected.y+selected.h/2)*scale,13,0,Math.PI*2);
          c.strokeStyle = '#fff6a1'; c.lineWidth = 4; c.stroke();
          c.restore();
        }
        // 내 위치 깜빡임 마커
        const px = playerPos.x * scale;
        const py = playerPos.y * scale;
        if (blinkOn) {
          c.fillStyle = 'rgba(255, 255, 255, 0.92)';
          c.beginPath();
          c.arc(px, py, 9, 0, Math.PI * 2);
          c.fill();

          c.fillStyle = '#e5484d';
          c.beginPath();
          c.arc(px, py, 6, 0, Math.PI * 2);
          c.fill();
        } else {
          c.strokeStyle = '#ffffff';
          c.lineWidth = 2.5;
          c.beginPath();
          c.arc(px, py, 7, 0, Math.PI * 2);
          c.stroke();

          c.fillStyle = '#ff7b7f';
          c.beginPath();
          c.arc(px, py, 4.5, 0, Math.PI * 2);
          c.fill();
        }
      }

      choose(ctx.game.route?.building.id || '');
      blinkTimer = setInterval(() => {
        blinkOn = !blinkOn;
        drawFrame();
      }, 450);

      // 범례
      const legend = el('div', 'mgs-map-legend');
      const legendItems = [
        { color: '#e5484d', label: '내 위치' },
        { color: BUILDING_STYLES.home.color, label: '내 집' },
        { color: BUILDING_STYLES.office.color, label: '마을 사무소' },
        { color: BUILDING_STYLES.shop.color, label: '솔방울상회' },
        { color: BUILDING_STYLES.museum.color, label: '박물관' },
        { color: BUILDING_STYLES.villager.color, label: '주민 집' },
      ];
      for (const item of legendItems) {
        const li = el('span', 'mgs-legend-item');
        const dot = el('span', 'mgs-legend-dot');
        dot.style.background = item.color;
        li.append(dot, el('span', '', item.label));
        legend.appendChild(li);
      }

      wrap.append(canvas, panel, legend);
      body.appendChild(wrap);
    },
  });
}

function drawBaseMap(canvas, world, seasonKey, scale) {
  const c = canvas.getContext('2d');
  if (!c) return;
  const palette = SEASON_TILE_COLORS[seasonKey] || SEASON_TILE_COLORS.spring;

  // 칸을 작은 점(정사각형)으로 그리기
  for (let y = 0; y < world.h; y++) {
    for (let x = 0; x < world.w; x++) {
      const code = Number(world.tiles[y * world.w + x]);
      c.fillStyle = palette[code] || palette[2];
      c.fillRect(x * scale, y * scale, scale, scale);
    }
  }

  // 건물 아이콘 그리기 (지붕 모양 + 색 점)
  for (const b of world.buildings || []) {
    const isVillager = b.id.startsWith('house_');
    const style = isVillager ? BUILDING_STYLES.villager : (BUILDING_STYLES[b.id] || BUILDING_STYLES.villager);
    const cx = (b.x + b.w / 2) * scale;
    const cy = (b.y + b.h / 2) * scale;
    const r = isVillager ? 6.5 : 8.5;

    // 흰 테두리 원
    c.fillStyle = '#fff9ec';
    c.beginPath();
    c.arc(cx, cy, r + 2, 0, Math.PI * 2);
    c.fill();

    // 건물 색 원
    c.fillStyle = style.color;
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.fill();

    // 작은 지붕 삼각형
    c.fillStyle = '#fff9ec';
    c.beginPath();
    c.moveTo(cx, cy - r * 0.55);
    c.lineTo(cx - r * 0.52, cy + r * 0.15);
    c.lineTo(cx + r * 0.52, cy + r * 0.15);
    c.closePath();
    c.fill();
  }
}
