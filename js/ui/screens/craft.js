// 작업대 (DIY 제작) 화면 (T-015) — 레시피 목록, 만들 수 있는 것 위로, 0.8초 망치 연출

import { RECIPES } from '../../data/recipes.js';
import { countItem } from '../../core/inventory.js';
import { josa } from '../../game/text.js';
import {
  applyCoreResult,
  el,
  getItemMeta,
  listRow,
  openScreenPanel,
  toastMsg,
} from './common.js';

export const CRAFT_ANIM_MS = 800;

// 순수 도우미: 배운 레시피를 만들 수 있는 것 우선으로 정렬
export function sortRecipesForCraft(state, recipes = RECIPES, canCraftFn = null) {
  const learned = new Set(state?.player?.recipes || []);
  const check = typeof canCraftFn === 'function' ? canCraftFn : () => false;
  const rows = [];
  recipes.forEach((recipe, order) => {
    if (!learned.has(recipe.id)) return;
    rows.push({ recipe, craftable: Boolean(check(state, recipe.id)), order });
  });
  rows.sort((a, b) => {
    if (a.craftable !== b.craftable) return a.craftable ? -1 : 1;
    return a.order - b.order;
  });
  return rows;
}

// 순수 도우미: 레시피 재료 보유/필요 현황
export function recipeMaterialStatus(inventory = [], materials = {}, countFn = countItem) {
  return Object.entries(materials).map(([id, need]) => {
    const have = countFn(inventory, id);
    return { id, have, need, ok: have >= need };
  });
}

function showHammerOverlay(itemName) {
  const mount = (typeof document !== 'undefined' && (document.getElementById('ui') || document.body)) || null;
  if (!mount) return { remove() {} };

  const overlay = el('div', 'mgs-craft-overlay');
  const modal = el('div', 'mgs-craft-modal');
  const hammer = el('div', 'mgs-hammer');
  hammer.append(el('div', 'mgs-hammer-handle'), el('div', 'mgs-hammer-head'));
  modal.append(hammer, el('div', '', `${itemName} 만드는 중...`));
  overlay.appendChild(modal);
  mount.appendChild(overlay);
  return {
    remove() {
      overlay.remove();
    },
  };
}

export function open(ctx) {
  let craftingTimer = null;
  let activeOverlay = null;
  let busy = false;

  function cleanupAnim() {
    if (craftingTimer !== null) {
      clearTimeout(craftingTimer);
      craftingTimer = null;
    }
    if (activeOverlay) {
      activeOverlay.remove();
      activeOverlay = null;
    }
    busy = false;
  }

  return openScreenPanel(ctx, {
    title: '작업대',
    onClose: cleanupAnim,
    onRender(body, { rerender }) {
      const { state, core } = ctx;
      const canCraftFn = (s, id) => core.crafting.canCraft(s, id);
      const countFn = core?.inventory?.countItem || countItem;
      const ordered = sortRecipesForCraft(state, RECIPES, canCraftFn);

      const topBar = el('div', 'mgs-top-bar');
      const craftableCount = ordered.filter((r) => r.craftable).length;
      topBar.append(
        el('span', 'mgs-badge-val', `배운 제작법 ${ordered.length}개`),
        el('span', 'mgs-sub-count', `지금 만들 수 있음 ${craftableCount}개`),
      );
      body.appendChild(topBar);

      if (ordered.length === 0) {
        body.appendChild(el('div', 'mgs-empty', '아직 배운 제작법이 없어요. 해변 유리병이나 사무소를 살펴보세요!'));
        return;
      }

      const list = el('div', 'mgs-list mgs-scroll-list');
      for (const { recipe, craftable } of ordered) {
        const outMeta = getItemMeta(ctx, recipe.output) || { id: recipe.output, name: recipe.name };
        const mats = recipeMaterialStatus(state.player.inventory, recipe.materials, countFn);

        const matsWrap = el('div', 'mgs-craft-mats');
        for (const m of mats) {
          const matMeta = getItemMeta(ctx, m.id);
          const label = `${matMeta?.name || m.id} ${m.have}/${m.need}`;
          matsWrap.appendChild(el('span', 'mgs-mat-chip' + (m.ok ? '' : ' lack'), label));
        }

        const btn = el('button', 'mgs-btn' + (craftable ? ' primary' : ''), '만들기');
        btn.type = 'button';
        btn.disabled = !craftable || busy;
        btn.addEventListener('click', () => {
          if (busy || !core.crafting.canCraft(state, recipe.id)) return;
          busy = true;
          rerender();
          activeOverlay = showHammerOverlay(outMeta.name);
          craftingTimer = setTimeout(() => {
            cleanupAnim();
            const res = core.crafting.craft(state, recipe.id);
            if (applyCoreResult(ctx, res)) {
              toastMsg(ctx, `${josa(outMeta.name, '을/를')} 완성했어요!`);
            }
            rerender();
          }, CRAFT_ANIM_MS);
        });

        list.appendChild(
          listRow({
            icon: outMeta,
            title: outMeta.name,
            badge: craftable ? el('span', 'mgs-pill green', '제작 가능') : null,
            subNode: matsWrap,
            right: btn,
            disabled: !craftable,
          }),
        );
      }

      body.appendChild(list);
    },
  });
}
