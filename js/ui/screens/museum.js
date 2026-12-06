// 박물관 화면 (T-015) — 화석 감정, 생물·화석 기부, 기부 현황(물고기 30 / 곤충 30 / 화석 16)

import { FISH } from '../../data/fish.js';
import { BUGS } from '../../data/bugs.js';
import { FOSSILS } from '../../data/fossils.js';
import { josa } from '../../game/text.js';
import {
  CATEGORY_LABELS,
  applyCoreResult,
  el,
  getItemMeta,
  itemIconEl,
  listRow,
  openScreenPanel,
  tabsBar,
  toastMsg,
} from './common.js';

export const MUSEUM_TOTALS = Object.freeze({
  fish: FISH.length,
  bug: BUGS.length,
  fossil: FOSSILS.length,
});

// 순수 도우미: 가방에서 기부할 수 있는 슬롯 목록 반환
export function getDonatableSlots(state, core, getMetaFn = null) {
  const bag = state?.player?.inventory || [];
  const lookup = getMetaFn || ((id) => core?.items?.getItem?.(id));
  const out = [];
  bag.forEach((slot, index) => {
    if (!slot || slot.id === 'fossil_unknown') return;
    const meta = lookup(slot.id);
    if (!meta || !['fish', 'bug', 'fossil'].includes(meta.category)) return;
    if (core?.museum?.isDonated?.(state, slot.id)) return;
    out.push({ index, slot, meta });
  });
  return out;
}

// 순수 도우미: 가방에서 감정할 수 있는 '알 수 없는 화석' 슬롯 목록 반환
export function getUnknownFossilSlots(state) {
  const bag = state?.player?.inventory || [];
  const out = [];
  bag.forEach((slot, index) => {
    if (slot?.id === 'fossil_unknown') out.push({ index, slot });
  });
  return out;
}

export function open(ctx) {
  const initTab = ctx?.extra?.tab || (typeof ctx?.extra === 'string' ? ctx.extra : 'donate');
  let activeTab = ['donate', 'appraise', 'exhibit'].includes(initTab) ? initTab : 'donate';
  let lastAppraised = [];

  return openScreenPanel(ctx, {
    title: '몽글 박물관',
    onRender(body, { rerender }) {
      const { state, core } = ctx;
      const counts = core.museum.museumCounts(state);

      // 상단 기부 현황 요약
      const stats = el('div', 'mgs-museum-stats');
      const items = [
        { key: 'fish', label: '물고기', n: counts.fish || 0, total: MUSEUM_TOTALS.fish },
        { key: 'bug', label: '곤충', n: counts.bug || 0, total: MUSEUM_TOTALS.bug },
        { key: 'fossil', label: '화석', n: counts.fossil || 0, total: MUSEUM_TOTALS.fossil },
      ];
      for (const st of items) {
        const box = el('div', 'mgs-stat-box');
        const pct = st.total > 0 ? Math.min(100, Math.round((st.n / st.total) * 100)) : 0;
        const bar = el('div', 'mgs-progress');
        const fill = document.createElement('span');
        fill.style.width = `${pct}%`;
        bar.appendChild(fill);
        box.append(
          el('div', 'mgs-stat-label', st.label),
          el('div', 'mgs-stat-num', `${st.n} / ${st.total}`),
          bar,
        );
        stats.appendChild(box);
      }
      body.appendChild(stats);

      const unknownCount = getUnknownFossilSlots(state).length;
      const donateCount = getDonatableSlots(state, core, (id) => getItemMeta(ctx, id)).length;

      body.appendChild(
        tabsBar(
          [
            { id: 'donate', label: `기부 (${donateCount})` },
            { id: 'appraise', label: `감정 (${unknownCount})` },
            { id: 'exhibit', label: '전시 현황' },
          ],
          activeTab,
          (id) => {
            activeTab = id;
            rerender();
          },
        ),
      );

      if (activeTab === 'donate') {
        renderDonateTab(body, ctx, rerender);
      } else if (activeTab === 'appraise') {
        renderAppraiseTab(body, ctx, lastAppraised, (names) => {
          lastAppraised = names;
          rerender();
        });
      } else {
        renderExhibitTab(body, ctx);
      }
    },
  });
}

function renderDonateTab(body, ctx, rerender) {
  const { state, core } = ctx;
  const donatables = getDonatableSlots(state, core, (id) => getItemMeta(ctx, id));

  if (donatables.length === 0) {
    body.appendChild(
      el('div', 'mgs-empty', '가방에 새로 기부할 물고기·곤충·화석이 없어요.\n알 수 없는 화석은 먼저 감정해 주세요.'),
    );
    return;
  }

  // 고유 종이 2개 이상이면 한 번에 기부 버튼 제공
  const uniqueFirst = [];
  const seen = new Set();
  for (const d of donatables) {
    if (!seen.has(d.slot.id)) {
      seen.add(d.slot.id);
      uniqueFirst.push(d);
    }
  }
  if (uniqueFirst.length >= 2) {
    const allBtn = el('button', 'mgs-btn primary', `미기부 ${uniqueFirst.length}점 모두 기부하기`);
    allBtn.type = 'button';
    allBtn.addEventListener('click', () => {
      let okCount = 0;
      for (const item of uniqueFirst) {
        const res = core.museum.donate(state, item.index);
        if (applyCoreResult(ctx, res, { skipSave: true })) okCount++;
      }
      if (okCount > 0) {
        ctx.save?.();
        toastMsg(ctx, `표본 ${okCount}점을 박물관에 기부했어요!`);
      }
      rerender();
    });
    body.appendChild(allBtn);
  }

  const list = el('div', 'mgs-list mgs-scroll-list');
  for (const { index, meta } of donatables) {
    const btn = el('button', 'mgs-btn primary', '기부');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      const res = core.museum.donate(state, index);
      if (applyCoreResult(ctx, res)) {
        toastMsg(ctx, `${josa(meta.name, '을/를')} 박물관에 기부했어요!`);
        rerender();
      }
    });

    list.appendChild(
      listRow({
        icon: meta,
        title: meta.name,
        badge: el('span', 'mgs-pill green', CATEGORY_LABELS[meta.category] || ''),
        subtitle: meta.desc || '',
        right: btn,
      }),
    );
  }
  body.appendChild(list);
}

function renderAppraiseTab(body, ctx, lastAppraised, onDone) {
  const { state, core } = ctx;
  const unknowns = getUnknownFossilSlots(state);

  if (lastAppraised.length > 0) {
    const card = el('div', 'mgs-card');
    card.append(
      el('h3', 'mgs-card-title', '감정 결과'),
      el('div', 'mgs-row-sub', lastAppraised.join(', ')),
    );
    body.appendChild(card);
  }

  if (unknowns.length === 0) {
    body.appendChild(el('div', 'mgs-empty', '가방에 감정할 알 수 없는 화석이 없어요.'));
    return;
  }

  if (unknowns.length >= 2) {
    const allBtn = el('button', 'mgs-btn primary', `화석 ${unknowns.length}개 전부 감정하기`);
    allBtn.type = 'button';
    allBtn.addEventListener('click', () => {
      const names = [];
      for (const { index } of unknowns) {
        const res = core.museum.appraise(state, index);
        if (applyCoreResult(ctx, res, { skipSave: true })) {
          const gained = res.events?.find((e) => e.type === 'gain')?.id;
          const meta = getItemMeta(ctx, gained);
          names.push(meta?.name || gained || '화석');
        }
      }
      if (names.length > 0) {
        ctx.save?.();
        toastMsg(ctx, `화석 ${names.length}개를 감정했어요!`);
      }
      onDone(names);
    });
    body.appendChild(allBtn);
  }

  const list = el('div', 'mgs-list mgs-scroll-list');
  const unknownMeta = getItemMeta(ctx, 'fossil_unknown') || { name: '알 수 없는 화석', icon: { shape: 'fossil' } };
  for (const { index } of unknowns) {
    const btn = el('button', 'mgs-btn primary', '감정');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      const res = core.museum.appraise(state, index);
      if (applyCoreResult(ctx, res)) {
        const gained = res.events?.find((e) => e.type === 'gain')?.id;
        const meta = getItemMeta(ctx, gained);
        const name = meta?.name || gained || '화석';
        toastMsg(ctx, `감정 결과: ${name}!`);
        onDone([name]);
      }
    });

    list.appendChild(
      listRow({
        icon: unknownMeta,
        title: unknownMeta.name,
        subtitle: `가방 ${index + 1}번 칸 · 느릿이 살펴봅니다.`,
        right: btn,
      }),
    );
  }
  body.appendChild(list);
}

function renderExhibitTab(body, ctx) {
  const { state } = ctx;
  const sections = [
    { key: 'fish', title: '물고기 전시실', catalog: FISH },
    { key: 'bug', title: '곤충 전시실', catalog: BUGS },
    { key: 'fossil', title: '화석 전시실', catalog: FOSSILS },
  ];

  for (const sec of sections) {
    const donatedIds = state.museum?.[sec.key] || [];
    const card = el('div', 'mgs-card');
    card.appendChild(el('h3', 'mgs-card-title', `${sec.title} (${donatedIds.length}/${sec.catalog.length})`));

    if (donatedIds.length === 0) {
      card.appendChild(el('div', 'mgs-row-sub', '아직 전시된 표본이 없어요.'));
    } else {
      const grid = el('div', 'mgs-exhibit-grid');
      for (const id of donatedIds) {
        const meta = getItemMeta(ctx, id) || sec.catalog.find((c) => c.id === id) || { id, name: id };
        const chip = el('div', 'mgs-exhibit-chip');
        chip.append(itemIconEl(meta, 30, meta.name), el('span', '', meta.name));
        grid.appendChild(chip);
      }
      card.appendChild(grid);
    }
    body.appendChild(card);
  }
}
