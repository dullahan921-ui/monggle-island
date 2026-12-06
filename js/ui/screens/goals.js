// 별도장 목표 화면 (T-015) — 하루 목표 5개 + 누적 별도장 목표 40개, 진행 막대, 받기 버튼

import { GOALS, DAILY_GOALS } from '../../data/goals.js';
import {
  applyCoreResult,
  currencyBar,
  el,
  formatNumber,
  listRow,
  openScreenPanel,
  stampEl,
  tabsBar,
  toastMsg,
} from './common.js';

// 순수 도우미: 하루 목표 상태 요약
export function summarizeDailyGoal(entry, defs = DAILY_GOALS) {
  const def = defs.find((d) => d.id === entry?.id);
  if (!def || !entry) return null;
  const done = Math.min(def.target, Math.max(0, entry.done || 0));
  const claimable = !entry.claimed && done >= def.target;
  const pct = def.target > 0 ? Math.min(100, Math.round((done / def.target) * 100)) : 0;
  return {
    id: entry.id,
    name: def.name,
    done,
    target: def.target,
    reward: def.reward,
    claimed: Boolean(entry.claimed),
    claimable,
    pct,
  };
}

// 순수 도우미: 누적 목표 상태 요약
export function summarizeGoal(goal, counters = {}, claimed = {}) {
  const tier = Math.max(0, claimed[goal.id] ?? 0);
  const maxTier = goal.tiers.length;
  const doneAll = tier >= maxTier;
  const count = Math.max(0, counters[goal.key] ?? 0);
  const target = doneAll ? goal.tiers[maxTier - 1] : goal.tiers[tier];
  const reward = doneAll ? 0 : goal.rewards[tier];
  const claimable = !doneAll && count >= target;
  const pct = doneAll ? 100 : Math.min(100, Math.round((count / target) * 100));
  return {
    id: goal.id,
    name: goal.name,
    key: goal.key,
    tier,
    maxTier,
    doneAll,
    count,
    target,
    reward,
    claimable,
    pct,
  };
}

// 순수 도우미: 받을 수 있는 목표 우선 정렬
export function sortGoalsForDisplay(goals = GOALS, counters = {}, claimed = {}) {
  return goals
    .map((g, order) => ({ ...summarizeGoal(g, counters, claimed), order }))
    .sort((a, b) => {
      if (a.claimable !== b.claimable) return a.claimable ? -1 : 1;
      if (a.doneAll !== b.doneAll) return a.doneAll ? 1 : -1;
      if (b.pct !== a.pct) return b.pct - a.pct;
      return a.order - b.order;
    });
}

export function open(ctx) {
  let activeTab = ctx?.extra === 'all' || ctx?.extra?.tab === 'all' ? 'all' : 'daily';

  return openScreenPanel(ctx, {
    title: '별도장 목표',
    onRender(body, { rerender }) {
      const { state, core } = ctx;
      const dailyList = (state.goals?.daily?.list || [])
        .map((e) => summarizeDailyGoal(e))
        .filter(Boolean);
      const longList = sortGoalsForDisplay(GOALS, state.goals?.counters, state.goals?.claimed);

      const dailyClaimable = dailyList.filter((d) => d.claimable).length;
      const longClaimable = longList.filter((g) => g.claimable).length;

      body.appendChild(
        currencyBar(
          state,
          dailyClaimable + longClaimable > 0
            ? `받을 보상 ${dailyClaimable + longClaimable}개`
            : '오늘도 차근차근!',
        ),
      );

      body.appendChild(
        tabsBar(
          [
            { id: 'daily', label: `하루 목표${dailyClaimable ? ` (${dailyClaimable})` : ''}` },
            { id: 'all', label: `누적 목표${longClaimable ? ` (${longClaimable})` : ''}` },
          ],
          activeTab,
          (id) => {
            activeTab = id;
            rerender();
          },
        ),
      );

      if (activeTab === 'daily') {
        renderDailyList(body, ctx, dailyList, core, rerender);
      } else {
        renderLongList(body, ctx, longList, core, rerender);
      }
    },
  });
}

function makeProgressNode(pct, labelText) {
  const wrap = el('div', '');
  wrap.style.display = 'flex';
  wrap.style.flexDirection = 'column';
  wrap.style.gap = '4px';
  const bar = el('div', 'mgs-progress amber');
  const fill = document.createElement('span');
  fill.style.width = `${pct}%`;
  bar.appendChild(fill);
  wrap.append(el('div', 'mgs-row-sub', labelText), bar);
  return wrap;
}

function renderDailyList(body, ctx, dailyList, core, rerender) {
  if (dailyList.length === 0) {
    body.appendChild(el('div', 'mgs-empty', '오늘의 목표가 아직 준비되지 않았어요.'));
    return;
  }

  const list = el('div', 'mgs-list mgs-scroll-list');
  for (const item of dailyList) {
    const right = el('div', 'mgs-row-right');
    right.appendChild(stampEl(item.reward, { unit: '' }));

    const btn = el(
      'button',
      'mgs-btn' + (item.claimable ? ' primary' : ''),
      item.claimed ? '완료됨' : item.claimable ? '받기' : '진행 중',
    );
    btn.type = 'button';
    btn.disabled = !item.claimable;
    btn.addEventListener('click', () => {
      const res = core.goals.claim(ctx.state, item.id);
      if (applyCoreResult(ctx, res)) {
        toastMsg(ctx, `별도장 ${formatNumber(item.reward)}개를 받았어요!`);
        rerender();
      }
    });
    right.appendChild(btn);

    list.appendChild(
      listRow({
        title: item.name,
        badge: item.claimed
          ? el('span', 'mgs-pill green', '수령 완료')
          : item.claimable
            ? el('span', 'mgs-pill amber', '달성!')
            : null,
        subNode: makeProgressNode(item.pct, `${item.done} / ${item.target}`),
        right,
        disabled: item.claimed,
      }),
    );
  }
  body.appendChild(list);
}

function renderLongList(body, ctx, longList, core, rerender) {
  const list = el('div', 'mgs-list mgs-scroll-list');
  for (const item of longList) {
    const stars = '★'.repeat(item.tier) + '☆'.repeat(item.maxTier - item.tier);
    const right = el('div', 'mgs-row-right');

    if (item.doneAll) {
      right.appendChild(el('span', 'mgs-pill green', '모두 달성'));
    } else {
      right.appendChild(stampEl(item.reward, { unit: '' }));
      const btn = el(
        'button',
        'mgs-btn' + (item.claimable ? ' primary' : ''),
        item.claimable ? '받기' : '진행 중',
      );
      btn.type = 'button';
      btn.disabled = !item.claimable;
      btn.addEventListener('click', () => {
        const res = core.goals.claim(ctx.state, item.id);
        if (applyCoreResult(ctx, res)) {
          toastMsg(ctx, `별도장 ${formatNumber(item.reward)}개를 받았어요!`);
          rerender();
        }
      });
      right.appendChild(btn);
    }

    list.appendChild(
      listRow({
        title: item.name,
        badge: el('span', 'mgs-pill amber', stars),
        subNode: makeProgressNode(
          item.pct,
          item.doneAll
            ? `누적 ${formatNumber(item.count)}회 (최종 달성)`
            : `${formatNumber(Math.min(item.count, item.target))} / ${formatNumber(item.target)}`,
        ),
        right,
        disabled: item.doneAll,
      }),
    );
  }
  body.appendChild(list);
}
