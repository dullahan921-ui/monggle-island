// 집 꾸미기 모드 아래쪽 도구 막대 (T-015) — 회전, 넣기, 가방에서 놓기, 벽지·바닥, 끝내기

import { getItem } from '../../core/items.js';
import { josa } from '../../game/text.js';
import {
  applyCoreResult,
  el,
  findFreeFurnitureSpot,
  getItemMeta,
  listRow,
  toastMsg,
} from './common.js';

const ROOM_LABELS = ['1층 방', '2층 방', '지하 방'];

// 순수 도우미: ctx.game.selectedFurniture에서 현재 방 가구 uid 해석
export function resolveSelectedFurniture(game, room) {
  const sel = game?.selectedFurniture;
  if (sel === null || sel === undefined) return null;
  const uid = typeof sel === 'object' ? sel.uid : sel;
  if (!Number.isInteger(uid)) return null;
  return (room?.items || []).find((it) => it.uid === uid) || null;
}

export function open(ctx) {
  const mount = (typeof document !== 'undefined' && (document.getElementById('ui') || document.body)) || null;
  if (!mount) return { close() {}, refresh() {} };

  let closed = false;
  let subPanel = null;

  const dock = el('div', 'mgs-decorate-dock');
  const statusEl = el('div', 'mgs-decorate-status', '');
  const bar = el('div', 'mgs-decorate-bar');

  const rotateBtn = el('button', 'mgs-btn', '회전');
  rotateBtn.type = 'button';

  const pickUpBtn = el('button', 'mgs-btn', '넣기');
  pickUpBtn.type = 'button';

  const placeBtn = el('button', 'mgs-btn primary', '가방에서 놓기');
  placeBtn.type = 'button';

  const coverBtn = el('button', 'mgs-btn', '벽지·바닥');
  coverBtn.type = 'button';

  const roomBtn = el('button', 'mgs-btn', '방 바꾸기');
  roomBtn.type = 'button';

  const exitBtn = el('button', 'mgs-btn amber', '끝내기');
  exitBtn.type = 'button';

  bar.append(rotateBtn, pickUpBtn, placeBtn, coverBtn, roomBtn, exitBtn);
  dock.append(statusEl, bar);
  mount.appendChild(dock);

  function getRoomIndex() {
    const rooms = ctx.state?.house?.rooms || [];
    const idx = ctx.extra?.roomIndex ?? ctx.game?.currentRoom ?? 0;
    return Math.max(0, Math.min(rooms.length - 1, idx));
  }

  function clearSelection() {
    if (typeof ctx.game?.clearSelectedFurniture === 'function') {
      ctx.game.clearSelectedFurniture();
    } else if (ctx.game && 'selectedFurniture' in ctx.game) {
      ctx.game.selectedFurniture = null;
    }
  }

  function syncUI() {
    if (closed) return;
    const rooms = ctx.state?.house?.rooms || [];
    const roomIndex = getRoomIndex();
    const room = rooms[roomIndex];
    const selected = resolveSelectedFurniture(ctx.game, room);
    const selMeta = selected ? getItemMeta(ctx, selected.id) : null;
    const roomName = ROOM_LABELS[roomIndex] || `${roomIndex + 1}번 방`;

    statusEl.textContent = selected
      ? `${roomName} · 선택: ${selMeta?.name || selected.id}`
      : `${roomName} · 가구를 눌러 옮기거나 아래 도구로 꾸며 보세요`;

    rotateBtn.disabled = !selected;
    pickUpBtn.disabled = !selected;
    roomBtn.style.display = rooms.length > 1 ? '' : 'none';
  }

  function closeSubPanel() {
    if (subPanel) {
      subPanel.close();
      subPanel = null;
    }
  }

  function close() {
    if (closed) return;
    closed = true;
    closeSubPanel();
    dock.remove();
    ctx.save?.();
    ctx.close?.();
  }

  rotateBtn.addEventListener('click', () => {
    const roomIndex = getRoomIndex();
    const room = ctx.state?.house?.rooms?.[roomIndex];
    const selected = resolveSelectedFurniture(ctx.game, room);
    if (!selected) {
      toastMsg(ctx, '먼저 방에서 가구를 눌러 골라 주세요.');
      return;
    }
    const res = ctx.core.housing.rotateFurniture(ctx.state, roomIndex, selected.uid);
    if (applyCoreResult(ctx, res)) {
      syncUI();
    }
  });

  pickUpBtn.addEventListener('click', () => {
    const roomIndex = getRoomIndex();
    const room = ctx.state?.house?.rooms?.[roomIndex];
    const selected = resolveSelectedFurniture(ctx.game, room);
    if (!selected) {
      toastMsg(ctx, '먼저 방에서 가구를 눌러 골라 주세요.');
      return;
    }
    const meta = getItemMeta(ctx, selected.id);
    let res = ctx.core.housing.pickUpFurniture(ctx.state, roomIndex, selected.uid, 'inventory');
    if (!res.ok && res.events?.some((e) => e.type === 'full')) {
      res = ctx.core.housing.pickUpFurniture(ctx.state, roomIndex, selected.uid, 'storage');
      if (applyCoreResult(ctx, res)) {
        clearSelection();
        toastMsg(ctx, `가방이 가득 차서 ${josa(meta?.name || '가구', '을/를')} 보관함에 넣었어요.`);
        syncUI();
        return;
      }
    }
    if (applyCoreResult(ctx, res)) {
      clearSelection();
      toastMsg(ctx, `${josa(meta?.name || '가구', '을/를')} 가방에 넣었어요.`);
      syncUI();
    }
  });

  placeBtn.addEventListener('click', () => {
    closeSubPanel();
    const bag = ctx.state?.player?.inventory || [];
    const furnSlots = [];
    bag.forEach((slot, idx) => {
      if (!slot) return;
      const meta = getItemMeta(ctx, slot.id);
      if (meta?.category === 'furniture') furnSlots.push({ idx, slot, meta });
    });

    subPanel = ctx.ui.openPanel({
      title: '가방에서 가구 놓기',
      onClose() { subPanel = null; },
      content(body, closeModal) {
        if (furnSlots.length === 0) {
          body.appendChild(el('div', 'mgs-empty', '가방에 놓을 수 있는 가구가 없어요.'));
          return;
        }
        const list = el('div', 'mgs-list mgs-scroll-list');
        for (const { idx, meta } of furnSlots) {
          const btn = el('button', 'mgs-btn primary', '놓기');
          btn.type = 'button';
          btn.addEventListener('click', () => {
            if (typeof ctx.game?.startPlaceFurniture === 'function') {
              ctx.game.startPlaceFurniture(idx);
              closeModal();
              syncUI();
              return;
            }
            const roomIndex = getRoomIndex();
            const room = ctx.state.house.rooms[roomIndex];
            const spot = findFreeFurnitureSpot(room, meta, (id) => getItemMeta(ctx, id) || getItem(id));
            if (!spot) {
              toastMsg(ctx, '이 방에 가구를 놓을 빈 자리가 없어요.');
              return;
            }
            const res = ctx.core.housing.placeFurniture(ctx.state, roomIndex, idx, spot.x, spot.y, 0);
            if (applyCoreResult(ctx, res)) {
              toastMsg(ctx, `${josa(meta.name, '을/를')} 놓았어요.`);
              closeModal();
              syncUI();
            }
          });
          list.appendChild(
            listRow({
              icon: meta,
              title: meta.name,
              subtitle: `${meta.size?.[0] || 1}×${meta.size?.[1] || 1}${meta.wall ? ' · 벽 가구' : ''}`,
              right: btn,
            }),
          );
        }
        body.appendChild(list);
      },
    });
    subPanel?.el?.classList.add('mgs-panel');
  });

  coverBtn.addEventListener('click', () => {
    closeSubPanel();
    const bag = ctx.state?.player?.inventory || [];
    const covers = [];
    bag.forEach((slot, idx) => {
      if (!slot) return;
      const meta = getItemMeta(ctx, slot.id);
      if (meta && (meta.category === 'wallpaper' || meta.category === 'floor')) {
        covers.push({ idx, slot, meta });
      }
    });

    subPanel = ctx.ui.openPanel({
      title: '벽지·바닥 바꾸기',
      onClose() { subPanel = null; },
      content(body, closeModal) {
        const roomIndex = getRoomIndex();
        const room = ctx.state.house.rooms[roomIndex];
        const curWall = getItemMeta(ctx, room?.wallpaper);
        const curFloor = getItemMeta(ctx, room?.floor);

        const curCard = el('div', 'mgs-card');
        curCard.appendChild(
          el('div', 'mgs-row-sub', `현재 벽지: ${curWall?.name || room?.wallpaper || '-'} · 현재 바닥: ${curFloor?.name || room?.floor || '-'}`),
        );
        body.appendChild(curCard);

        if (covers.length === 0) {
          body.appendChild(el('div', 'mgs-empty', '가방에 벽지나 바닥이 없어요.'));
          return;
        }
        const list = el('div', 'mgs-list mgs-scroll-list');
        for (const { idx, meta } of covers) {
          const isWall = meta.category === 'wallpaper';
          const btn = el('button', 'mgs-btn primary', '적용');
          btn.type = 'button';
          btn.addEventListener('click', () => {
            const res = isWall
              ? ctx.core.housing.setWallpaper(ctx.state, roomIndex, idx)
              : ctx.core.housing.setFloor(ctx.state, roomIndex, idx);
            if (applyCoreResult(ctx, res)) {
              toastMsg(ctx, `${josa(isWall ? '벽지' : '바닥', '을/를')} ${josa(meta.name, '으로/로')} 바꿨어요.`);
              closeModal();
              syncUI();
            }
          });
          list.appendChild(
            listRow({
              icon: meta,
              title: meta.name,
              badge: el('span', 'mgs-pill', isWall ? '벽지' : '바닥'),
              right: btn,
            }),
          );
        }
        body.appendChild(list);
      },
    });
    subPanel?.el?.classList.add('mgs-panel');
  });

  roomBtn.addEventListener('click', () => {
    const rooms = ctx.state?.house?.rooms || [];
    if (rooms.length <= 1) return;
    if (typeof ctx.game?.setRoom === 'function') {
      const next = (getRoomIndex() + 1) % rooms.length;
      ctx.game.setRoom(next);
      syncUI();
    } else {
      toastMsg(ctx, '방 이동 기능은 준비 중이에요.');
    }
  });

  exitBtn.addEventListener('click', () => {
    ctx.game?.exitDecorate?.();
    close();
  });

  syncUI();
  return { close, refresh: syncUI, el: dock };
}
