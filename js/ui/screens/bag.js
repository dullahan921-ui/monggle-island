// 가방 화면 (T-015) — 격자(20/30/40칸), 들기/놓기/심기/사용/버리기/정보 (먹기 없음)

import { getItem } from '../../core/items.js';
import { josa } from '../../game/text.js';
import {
  CATEGORY_LABELS,
  applyCoreResult,
  countUsedSlots,
  currencyBar,
  el,
  findFreeFurnitureSpot,
  formatNumber,
  getItemMeta,
  itemIconEl,
  openScreenPanel,
  toastMsg,
} from './common.js';

// 순수 도우미: 선택된 아이템과 현재 장면에 따라 가능한 행동 목록을 계산 (먹기 없음)
export function getBagActions(item, scene = 'island') {
  if (!item) return [];
  const actions = [];
  const cat = item.category;

  if (cat === 'tool') {
    actions.push({ id: 'equip', label: '들기', primary: true });
  }
  if (cat === 'furniture' && scene === 'home') {
    actions.push({ id: 'place', label: '놓기', primary: true });
  }
  if (['fruit', 'seed', 'flower'].includes(cat) && scene === 'island') {
    actions.push({ id: 'plant', label: '심기', primary: true });
  }
  if (item.id === 'money_bag') {
    actions.push({ id: 'use_money', label: '사용', primary: true });
  }
  if (cat === 'wallpaper' && scene === 'home') {
    actions.push({ id: 'use_wall', label: '벽지 바꾸기', primary: true });
  }
  if (cat === 'floor' && scene === 'home') {
    actions.push({ id: 'use_floor', label: '바닥 바꾸기', primary: true });
  }
  if (cat === 'recipe') {
    actions.push({ id: 'use_recipe', label: '사용(배우기)', primary: true });
  }
  if (scene === 'island') {
    actions.push({ id: 'drop', label: '땅에 버리기' });
  }
  actions.push({ id: 'info', label: '정보' });
  return actions;
}

function getEquippedSlot(ctx) {
  if (Number.isInteger(ctx?.game?.equippedSlot)) return ctx.game.equippedSlot;
  if (Number.isInteger(ctx?.state?.player?.equippedSlot)) return ctx.state.player.equippedSlot;
  return -1;
}

export function open(ctx) {
  let selectedIdx = -1;
  let showInfo = false;

  const panel = openScreenPanel(ctx, {
    title: '가방',
    onRender(body, { rerender, close }) {
      const { state, core, ui } = ctx;
      const bag = state.player.inventory || [];
      const used = countUsedSlots(bag);
      const cap = state.player.bagSize || bag.length;
      const scene = state.player.scene || 'island';
      const equippedIdx = getEquippedSlot(ctx);

      if (selectedIdx >= bag.length || !bag[selectedIdx]) {
        selectedIdx = -1;
        showInfo = false;
      }

      body.appendChild(currencyBar(state, `${used} / ${cap}칸`));

      // 가방 격자
      const gridWrap = el('div', 'mgs-bag-grid');
      const grid = ui.itemGrid(bag, {
        selectedIndex: selectedIdx,
        getItem: (id) => getItemMeta(ctx, id),
        showEmpty: true,
        onTap(_slot, idx) {
          if (selectedIdx === idx) {
            selectedIdx = -1;
            showInfo = false;
          } else {
            selectedIdx = idx;
            showInfo = false;
          }
          rerender();
        },
      });

      // 들고 있는 도구 표시 배지
      if (equippedIdx >= 0 && grid.children[equippedIdx] && bag[equippedIdx]) {
        grid.children[equippedIdx].appendChild(el('span', 'mgs-item-slot-equipped', '착용'));
      }

      gridWrap.appendChild(grid);
      body.appendChild(gridWrap);

      // 선택된 아이템 행동 상자
      if (selectedIdx >= 0 && bag[selectedIdx]) {
        const slot = bag[selectedIdx];
        const meta = getItemMeta(ctx, slot.id) || { id: slot.id, name: slot.id };
        const box = el('div', 'mgs-detail-box');

        const head = el('div', 'mgs-detail-head');
        const iconBox = el('div', 'mgs-row-icon');
        iconBox.appendChild(itemIconEl(meta, 34, meta.name));
        const headInfo = el('div', 'mgs-row-main');
        const titleRow = el('div', 'mgs-row-title');
        titleRow.appendChild(el('span', '', meta.name || slot.id));
        if (meta.category && CATEGORY_LABELS[meta.category]) {
          titleRow.appendChild(el('span', 'mgs-pill', CATEGORY_LABELS[meta.category]));
        }
        if (slot.qty > 1) {
          titleRow.appendChild(el('span', 'mgs-pill green', `${slot.qty}개`));
        }
        const subParts = [];
        if (typeof meta.sell === 'number') subParts.push(`팔기 ${formatNumber(meta.sell)} 도토리`);
        if (typeof slot.durability === 'number' && meta.durability) {
          subParts.push(`내구도 ${slot.durability}/${meta.durability}`);
        }
        headInfo.append(titleRow, el('div', 'mgs-row-sub', subParts.join(' · ')));
        head.append(iconBox, headInfo);
        box.appendChild(head);

        // 집 밖에서 가구/벽지/바닥 안내
        if (scene !== 'home' && ['furniture', 'wallpaper', 'floor'].includes(meta.category)) {
          box.appendChild(el('div', 'mgs-detail-meta', '집 안에서 사용하면 방에 놓거나 바꿀 수 있어요.'));
        }

        // 행동 버튼들
        const actions = getBagActions(meta, scene);
        const btnWrap = el('div', 'mgs-btn-wrap');
        const roomIndex = ctx.game?.currentRoom ?? 0;

        for (const act of actions) {
          const btn = el('button', 'mgs-btn' + (act.primary ? ' primary' : ''), act.label);
          btn.type = 'button';
          btn.addEventListener('click', () => handleAction(act.id, selectedIdx, slot, meta, roomIndex, rerender, close));
          btnWrap.appendChild(btn);
        }
        box.appendChild(btnWrap);

        // 정보 보기 펼침
        if (showInfo) {
          const infoLines = [];
          if (meta.desc) infoLines.push(meta.desc);
          if (meta.size) infoLines.push(`크기: ${meta.size[0]}×${meta.size[1]}${meta.wall ? ' (벽 가구)' : ''}`);
          if (Array.isArray(meta.tags) && meta.tags.length > 0) infoLines.push(`분위기: ${meta.tags.join(', ')}`);
          if (['fish', 'bug', 'fossil'].includes(meta.category) && meta.id !== 'fossil_unknown') {
            const donated = core?.museum?.isDonated?.(state, meta.id);
            infoLines.push(donated ? '박물관 기부: 완료' : '박물관 기부: 아직 안 함');
          }
          if (infoLines.length === 0) infoLines.push(`${meta.name} (${CATEGORY_LABELS[meta.category] || '물건'})`);
          box.appendChild(el('div', 'mgs-detail-meta', infoLines.join(' · ')));
        }

        body.appendChild(box);
      } else {
        body.appendChild(el('div', 'mgs-empty', '아이템을 누르면 할 수 있는 행동이 나타나요.'));
      }
    },
  });

  function handleAction(actionId, idx, slot, meta, roomIndex, rerender, close) {
    const { state, core } = ctx;

    if (actionId === 'info') {
      showInfo = !showInfo;
      rerender();
      return;
    }

    if (actionId === 'equip') {
      if (typeof ctx.game?.equipTool === 'function') {
        ctx.game.equipTool(idx);
        ctx.refresh?.();
        ctx.save?.();
        toastMsg(ctx, `${josa(meta.name, '을/를')} 손에 들었어요.`);
        rerender();
      } else if (typeof ctx.game?.equip === 'function') {
        ctx.game.equip(idx);
        ctx.refresh?.();
        ctx.save?.();
        toastMsg(ctx, `${josa(meta.name, '을/를')} 손에 들었어요.`);
        rerender();
      } else {
        toastMsg(ctx, '도구 들기 기능은 준비 중이에요.');
      }
      return;
    }

    if (actionId === 'place') {
      if (typeof ctx.game?.placeFurnitureFromBag === 'function') {
        ctx.game.placeFurnitureFromBag(idx);
        close();
        return;
      }
      const room = state.house?.rooms?.[roomIndex];
      const spot = findFreeFurnitureSpot(room, meta, (id) => getItemMeta(ctx, id) || getItem(id));
      if (!spot) {
        toastMsg(ctx, '방에 가구를 놓을 빈 자리가 없어요.');
        return;
      }
      const res = core.housing.placeFurniture(state, roomIndex, idx, spot.x, spot.y, 0);
      if (applyCoreResult(ctx, res)) {
        toastMsg(ctx, `${josa(meta.name, '을/를')} 방에 놓았어요.`);
        rerender();
      }
      return;
    }

    if (actionId === 'plant') {
      const { x, y } = core.world.frontTile(state.player.x, state.player.y, state.player.facing);
      const res = core.gather.plant(state, x, y, idx);
      if (applyCoreResult(ctx, res)) {
        toastMsg(ctx, `${josa(meta.name, '을/를')} 땅에 심었어요.`);
        rerender();
      }
      return;
    }

    if (actionId === 'use_money') {
      const res = core.economy.useMoneyBag(state, idx);
      if (applyCoreResult(ctx, res)) {
        rerender();
      }
      return;
    }

    if (actionId === 'use_wall') {
      const res = core.housing.setWallpaper(state, roomIndex, idx);
      if (applyCoreResult(ctx, res)) {
        toastMsg(ctx, `벽지를 ${josa(meta.name, '으로/로')} 바꿨어요.`);
        rerender();
      }
      return;
    }

    if (actionId === 'use_floor') {
      const res = core.housing.setFloor(state, roomIndex, idx);
      if (applyCoreResult(ctx, res)) {
        toastMsg(ctx, `바닥을 ${josa(meta.name, '으로/로')} 바꿨어요.`);
        rerender();
      }
      return;
    }

    if (actionId === 'use_recipe') {
      const res = core.crafting.learnRecipe(state, idx);
      if (applyCoreResult(ctx, res)) {
        toastMsg(ctx, `${josa(meta.name, '을/를')} 배웠어요.`);
        rerender();
      }
      return;
    }

    if (actionId === 'drop') {
      if (typeof ctx.game?.dropFromBag === 'function') {
        const res = ctx.game.dropFromBag(idx);
        if (res && typeof res === 'object' && 'ok' in res) applyCoreResult(ctx, res);
        else { ctx.refresh?.(); ctx.save?.(); }
        rerender();
        return;
      }
      const px = Math.floor(state.player.x);
      const py = Math.floor(state.player.y);
      const removed = core.inventory.removeAt(state.player.inventory, idx, 1);
      if (!removed) {
        toastMsg(ctx, '버릴 수 없는 물건이에요.');
        return;
      }
      core.world.addObject(state.world, 'item', px, py, { itemId: slot.id, qty: 1 });
      applyCoreResult(ctx, {
        ok: true,
        events: [{ type: 'drop', id: slot.id, qty: 1, x: px, y: py }],
      });
      toastMsg(ctx, `${josa(meta.name, '을/를')} 땅에 내려놓았어요.`);
      rerender();
    }
  }

  return panel;
}
