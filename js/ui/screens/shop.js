// 솔방울상회 화면 (T-015) — 영업시간 확인, 사기, 여러 개 선택 팔기

import { getItem } from '../../core/items.js';
import { josa } from '../../game/text.js';
import {
  CATEGORY_LABELS,
  applyCoreResult,
  currencyBar,
  el,
  formatNumber,
  getItemMeta,
  getNow,
  listRow,
  openScreenPanel,
  priceEl,
  qtyPicker,
  tabsBar,
  toastMsg,
} from './common.js';

// 순수 도우미: 가방에서 선택한 슬롯·수량의 팔기 합계 계산
export function calcSellTotal(inventory = [], selection = new Map(), sellPriceFn = (id) => getItem(id)?.sell ?? 0) {
  const entries = [];
  let total = 0;
  let count = 0;

  const pairs = selection instanceof Map
    ? [...selection.entries()]
    : Object.entries(selection || {}).map(([k, v]) => [Number(k), v]);

  for (const [index, rawQty] of pairs) {
    const slot = inventory[index];
    if (!slot || !slot.id) continue;
    const qty = Math.max(0, Math.min(slot.qty || 1, Math.floor(Number(rawQty) || 0)));
    if (qty <= 0) continue;
    const unitPrice = Math.max(0, Number(sellPriceFn(slot.id)) || 0);
    const subtotal = unitPrice * qty;
    entries.push({ index, id: slot.id, qty, unitPrice, subtotal });
    count += qty;
    total += subtotal;
  }

  return { count, total, entries };
}

export function open(ctx) {
  const initTab = ctx?.extra === 'sell' || ctx?.extra?.tab === 'sell' ? 'sell' : 'buy';
  let activeTab = initTab;
  const selection = new Map();

  return openScreenPanel(ctx, {
    title: '솔방울상회',
    onRender(body, { rerender }) {
      const { state, core, ui } = ctx;
      const now = getNow(ctx);
      const isOpen = core.economy.isShopOpen(now);

      body.appendChild(currencyBar(state, isOpen ? '영업 중 (08:00~22:00)' : '영업 종료'));

      if (!isOpen) {
        const closedCard = el('div', 'mgs-card');
        closedCard.append(
          el('h3', 'mgs-card-title', '지금은 문이 닫혀 있어요'),
          el('div', 'mgs-row-sub', '솔방울상회는 아침 8시부터 밤 10시까지 열어요. 내일 아침에 다시 놀러 오세요!'),
        );
        body.appendChild(closedCard);
        return;
      }

      body.appendChild(
        tabsBar(
          [
            { id: 'buy', label: '사기' },
            { id: 'sell', label: '팔기' },
          ],
          activeTab,
          (id) => {
            activeTab = id;
            rerender();
          },
        ),
      );

      if (activeTab === 'buy') {
        renderBuyTab(body, ctx, now, rerender);
      } else {
        renderSellTab(body, ctx, now, selection, ui, rerender);
      }
    },
  });
}

function renderBuyTab(body, ctx, now, rerender) {
  const { state, core } = ctx;
  const stock = core.economy.shopStock(state) || [];

  if (stock.length === 0) {
    body.appendChild(el('div', 'mgs-empty', '오늘 진열된 상품이 없어요.'));
    return;
  }

  // 오늘 한정 상품을 먼저, 그 다음 상시 상품 표시
  const ordered = [
    ...stock.filter((e) => e.limited),
    ...stock.filter((e) => !e.limited),
  ];

  const list = el('div', 'mgs-list mgs-scroll-list');
  for (const entry of ordered) {
    const meta = getItemMeta(ctx, entry.id);
    if (!meta || !meta.buy) continue;

    const sold = Boolean(entry.sold);
    const lack = state.player.coins < meta.buy;
    const badge = entry.limited
      ? el('span', 'mgs-pill amber', sold ? '품절' : '오늘 한정')
      : el('span', 'mgs-pill', CATEGORY_LABELS[meta.category] || '상시');

    const buyBtn = el('button', 'mgs-btn' + (!sold && !lack ? ' primary' : ''), sold ? '품절' : lack ? '부족' : '사기');
    buyBtn.type = 'button';
    buyBtn.disabled = sold || lack;
    buyBtn.addEventListener('click', () => {
      const res = core.economy.buy(state, entry.id, now);
      if (applyCoreResult(ctx, res)) {
        toastMsg(ctx, `${josa(meta.name, '을/를')} 샀어요.`);
        rerender();
      }
    });

    const right = el('div', 'mgs-row-right');
    right.append(priceEl(meta.buy, { lack: lack || sold, unit: '' }), buyBtn);

    list.appendChild(
      listRow({
        icon: meta,
        title: meta.name,
        badge,
        subtitle: meta.durability ? `내구도 ${meta.durability}` : (meta.size ? `가구 ${meta.size[0]}×${meta.size[1]}` : ''),
        right,
        disabled: sold || lack,
      }),
    );
  }

  body.appendChild(list);
}

function renderSellTab(body, ctx, now, selection, ui, rerender) {
  const { state, core } = ctx;
  const bag = state.player.inventory || [];
  const priceFn = (id) => core.economy.sellPrice(id);

  // 비어 있거나 변경된 슬롯은 선택에서 정리
  for (const [idx, qty] of [...selection.entries()]) {
    const slot = bag[idx];
    if (!slot) selection.delete(idx);
    else if (qty > slot.qty) selection.set(idx, slot.qty);
  }

  const sellable = [];
  bag.forEach((slot, idx) => {
    if (!slot) return;
    const meta = getItemMeta(ctx, slot.id);
    if (!meta) return;
    const price = priceFn(slot.id);
    if (price > 0) sellable.push({ idx, slot, meta, price });
  });

  if (sellable.length === 0) {
    body.appendChild(el('div', 'mgs-empty', '가방에 팔 수 있는 물건이 없어요.'));
    return;
  }

  const list = el('div', 'mgs-list mgs-scroll-list');
  for (const { idx, slot, meta, price } of sellable) {
    const pickedQty = selection.get(idx) || 0;
    const isSelected = pickedQty > 0;

    const right = el('div', 'mgs-row-right');
    right.appendChild(priceEl(isSelected ? price * pickedQty : price, { unit: '' }));

    if (isSelected && slot.qty > 1) {
      right.appendChild(
        qtyPicker({
          min: 1,
          max: slot.qty,
          value: pickedQty,
          onChange(next) {
            selection.set(idx, next);
            rerender();
          },
        }),
      );
    }

    const subtitle = slot.qty > 1
      ? `보유 ${slot.qty}개 · 개당 ${formatNumber(price)} 도토리`
      : `${CATEGORY_LABELS[meta.category] || '물건'}`;

    list.appendChild(
      listRow({
        icon: meta,
        title: meta.name,
        badge: isSelected ? el('span', 'mgs-pill green', `선택 ${pickedQty}개`) : null,
        subtitle,
        right,
        selected: isSelected,
        onClick() {
          if (isSelected) selection.delete(idx);
          else selection.set(idx, slot.qty || 1);
          rerender();
        },
      }),
    );
  }
  body.appendChild(list);

  // 합계 및 판매 확인 바
  const summary = calcSellTotal(bag, selection, priceFn);
  const foot = el('div', 'mgs-sticky-foot');

  const sumInfo = el('div', 'mgs-row-main');
  sumInfo.appendChild(el('div', 'mgs-row-title', `선택 ${summary.count}개`));
  sumInfo.appendChild(priceEl(summary.total, { unit: '도토리' }));

  const actions = el('div', 'mgs-btn-wrap');
  if (summary.count > 0) {
    const clearBtn = el('button', 'mgs-btn', '해제');
    clearBtn.type = 'button';
    clearBtn.addEventListener('click', () => {
      selection.clear();
      rerender();
    });
    actions.appendChild(clearBtn);
  }

  const sellBtn = el('button', 'mgs-btn primary', '팔기 확인');
  sellBtn.type = 'button';
  sellBtn.disabled = summary.entries.length === 0;
  sellBtn.addEventListener('click', async () => {
    const cur = calcSellTotal(state.player.inventory, selection, priceFn);
    if (cur.entries.length === 0) return;
    const ok = await ui.confirm(
      `선택한 물건 ${cur.count}개를 총 ${formatNumber(cur.total)} 도토리에 팔까요?`,
      { okLabel: '팔기' },
    );
    if (!ok) return;

    let earned = 0;
    let soldCount = 0;
    for (const item of cur.entries) {
      const res = core.economy.sell(state, item.index, item.qty, now);
      if (applyCoreResult(ctx, res, { skipSave: true })) {
        earned += item.subtotal;
        soldCount += item.qty;
      }
    }
    selection.clear();
    if (soldCount > 0) {
      ctx.save?.();
      toastMsg(ctx, `${soldCount}개를 팔아 ${formatNumber(earned)} 도토리를 받았어요.`);
    }
    rerender();
  });

  actions.appendChild(sellBtn);
  foot.append(sumInfo, actions);
  body.appendChild(foot);
}
