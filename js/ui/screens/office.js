// 마을 사무소 화면 (T-015) — 대출 갚기, 집 늘리기 신청, 별도장 교환, 집 평가

import { UPGRADE_COSTS } from '../../core/house-levels.js';
import { RECIPES } from '../../data/recipes.js';
import { josa } from '../../game/text.js';
import {
  applyCoreResult,
  currencyBar,
  el,
  formatNumber,
  listRow,
  openScreenPanel,
  priceEl,
  stampEl,
  tabsBar,
  toastMsg,
} from './common.js';

export const HOUSE_LEVEL_NAMES = ['텐트', '작은 집', '넓은 방', '2층 집', '지하가 있는 집'];
export const HOUSE_ROOM_DESC = ['4×4 (방 1개)', '6×6 (방 1개)', '8×8 (방 1개)', '8×8 + 6×6 (방 2개)', '8×8 + 6×6 + 8×8 (방 3개)'];

// 순수 도우미: 대출 갚기 버튼 금액 계산 (1000 / 10000 / 전부)
export function getLoanPaymentOptions(loan, coins) {
  const safeLoan = Math.max(0, Math.floor(loan || 0));
  const safeCoins = Math.max(0, Math.floor(coins || 0));
  const allAmount = Math.min(safeLoan, safeCoins);
  return [
    {
      id: '1000',
      label: '1,000 갚기',
      amount: 1000,
      enabled: safeLoan >= 1000 && safeCoins >= 1000,
    },
    {
      id: '10000',
      label: '10,000 갚기',
      amount: 10000,
      enabled: safeLoan >= 10000 && safeCoins >= 10000,
    },
    {
      id: 'all',
      label: allAmount > 0 ? `전부 (${formatNumber(allAmount)})` : '전부 갚기',
      amount: allAmount,
      enabled: allAmount > 0,
    },
  ];
}

// 순수 도우미: 집 점수 평가 등급
export function evaluateHouseRank(score) {
  const n = Math.max(0, Math.floor(score || 0));
  if (n >= 220) {
    return { grade: 'S', title: '최고의 아늑한 집', comment: '가구 조합과 분위기가 완벽하게 어우러져 있어요!' };
  }
  if (n >= 120) {
    return { grade: 'A', title: '멋지게 꾸민 집', comment: '다양한 가구와 세트 조합이 아주 돋보여요.' };
  }
  if (n >= 50) {
    return { grade: 'B', title: '포근한 시작', comment: '조금씩 취향이 드러나고 있어요. 같은 계열 가구를 더 모아 보세요.' };
  }
  return { grade: 'C', title: '비어 있는 공간', comment: '가구를 하나씩 놓아 나만의 방을 꾸며 보세요!' };
}

// 순수 도우미: 별도장 교환 가능 여부 판단
export function getRedeemStatus(state, reward) {
  const p = state.player;
  const h = state.house;
  if (reward.id === 'loan') {
    if (h.level > 0 || h.loan <= 0) return { available: false, completed: true, reason: '텐트 이사 비용만 가능' };
  } else if (reward.id === 'bag30') {
    if (p.bagSize >= 30) return { available: false, completed: true, reason: '이미 확장됨' };
  } else if (reward.id === 'bag40') {
    if (p.bagSize >= 40) return { available: false, completed: true, reason: '이미 확장됨' };
    if (p.bagSize < 30) return { available: false, completed: false, reason: '가방 30칸을 먼저 교환하세요' };
  } else if (reward.id === 'recipes') {
    const left = RECIPES.filter((r) => !p.recipes.includes(r.id)).length;
    if (left === 0) return { available: false, completed: true, reason: '모든 제작법 습득 완료' };
  }
  if (p.stamps < reward.cost) {
    return { available: false, completed: false, reason: '별도장이 부족해요' };
  }
  return { available: true, completed: false, reason: '' };
}

export function open(ctx) {
  const initTab = ctx?.extra?.tab || (typeof ctx?.extra === 'string' ? ctx.extra : 'loan');
  let activeTab = ['loan', 'redeem', 'eval'].includes(initTab) ? initTab : 'loan';

  return openScreenPanel(ctx, {
    title: '마을 사무소',
    onRender(body, { rerender }) {
      const { state } = ctx;
      body.appendChild(currencyBar(state, HOUSE_LEVEL_NAMES[state.house.level] || '내 집'));

      body.appendChild(
        tabsBar(
          [
            { id: 'loan', label: '대출·집 늘리기' },
            { id: 'redeem', label: '별도장 교환' },
            { id: 'eval', label: '집 평가' },
          ],
          activeTab,
          (id) => {
            activeTab = id;
            rerender();
          },
        ),
      );

      if (activeTab === 'loan') renderLoanTab(body, ctx, rerender);
      else if (activeTab === 'redeem') renderRedeemTab(body, ctx, rerender);
      else renderEvalTab(body, ctx);
    },
  });
}

function renderLoanTab(body, ctx, rerender) {
  const { state, core, ui } = ctx;
  const { house, player } = state;

  // 현재 집 정보 카드
  const infoCard = el('div', 'mgs-card');
  infoCard.appendChild(el('h3', 'mgs-card-title', `현재 집: ${HOUSE_LEVEL_NAMES[house.level] || '내 집'}`));
  infoCard.appendChild(el('div', 'mgs-row-sub', `방 구성: ${HOUSE_ROOM_DESC[house.level] || `${house.rooms.length}개`}`));

  const loanLine = el('div', 'mgs-row-title');
  loanLine.appendChild(el('span', '', '남은 대출: '));
  loanLine.appendChild(priceEl(house.loan, { unit: '도토리' }));
  infoCard.appendChild(loanLine);

  if (house.loan > 0) {
    const btnWrap = el('div', 'mgs-btn-wrap');
    const options = getLoanPaymentOptions(house.loan, player.coins);
    for (const opt of options) {
      const btn = el('button', 'mgs-btn' + (opt.id === 'all' && opt.enabled ? ' primary' : ''), opt.label);
      btn.type = 'button';
      btn.disabled = !opt.enabled;
      btn.addEventListener('click', () => {
        const res = core.economy.payLoan(state, opt.amount);
        if (applyCoreResult(ctx, res)) {
          toastMsg(ctx, `${formatNumber(opt.amount)} 도토리를 갚았어요.`);
          rerender();
        }
      });
      btnWrap.appendChild(btn);
    }
    infoCard.appendChild(btnWrap);

    if (house.level === 0) {
      infoCard.appendChild(
        el('div', 'mgs-row-sub', '팁: 텐트 이사 비용은 별도장 교환 탭에서 별도장 3,000개로도 한 번에 갚을 수 있어요.'),
      );
    }
  } else {
    infoCard.appendChild(el('span', 'mgs-pill green', '대출을 모두 갚았어요!'));
  }

  body.appendChild(infoCard);

  // 집 늘리기 신청 카드
  const upCard = el('div', 'mgs-card');
  upCard.appendChild(el('h3', 'mgs-card-title', '집 늘리기'));

  const nextLevel = house.level + 1;
  if (house.pendingLevel !== null) {
    upCard.appendChild(
      el(
        'div',
        'mgs-row-sub',
        `${HOUSE_LEVEL_NAMES[house.pendingLevel]} 공사를 신청했어요! 내일 아침 새 집으로 바뀌어요.`,
      ),
    );
  } else if (nextLevel >= UPGRADE_COSTS.length) {
    upCard.appendChild(el('div', 'mgs-row-sub', '이미 가장 넓은 단계까지 집을 늘렸어요!'));
  } else {
    const nextCost = UPGRADE_COSTS[nextLevel];
    upCard.appendChild(
      el('div', 'mgs-row-sub', `다음 단계: ${HOUSE_LEVEL_NAMES[nextLevel]} (${HOUSE_ROOM_DESC[nextLevel]})`),
    );
    const costLine = el('div', 'mgs-row-sub');
    costLine.append('새 대출 비용: ', priceEl(nextCost, { unit: '도토리' }));
    upCard.appendChild(costLine);

    const canRequest = house.loan === 0;
    if (!canRequest) {
      upCard.appendChild(el('div', 'mgs-row-sub', '남은 대출을 모두 갚으면 신청할 수 있어요.'));
    }

    const reqBtn = el('button', 'mgs-btn' + (canRequest ? ' primary' : ''), '집 늘리기 신청');
    reqBtn.type = 'button';
    reqBtn.disabled = !canRequest;
    reqBtn.addEventListener('click', async () => {
      const ok = await ui.confirm(
        `${josa(HOUSE_LEVEL_NAMES[nextLevel], '으로/로')} 넓힐까요? 내일 집이 바뀌고 ${formatNumber(nextCost)} 도토리 대출이 생겨요.`,
        { okLabel: '신청하기' },
      );
      if (!ok) return;
      const res = core.economy.requestUpgrade(state);
      if (applyCoreResult(ctx, res)) {
        rerender();
      }
    });
    upCard.appendChild(reqBtn);
  }

  body.appendChild(upCard);
}

function renderRedeemTab(body, ctx, rerender) {
  const { state, core, ui } = ctx;
  const rewards = core.goals.REWARDS || [];
  const list = el('div', 'mgs-list mgs-scroll-list');

  for (const reward of rewards) {
    const status = getRedeemStatus(state, reward);
    const btn = el(
      'button',
      'mgs-btn' + (status.available ? ' primary' : ''),
      status.completed ? '완료됨' : '교환',
    );
    btn.type = 'button';
    btn.disabled = !status.available;
    btn.addEventListener('click', async () => {
      const ok = await ui.confirm(
        `별도장 ${formatNumber(reward.cost)}개로 ${josa(`'${reward.name}'`, '을/를')} 교환할까요?`,
        { okLabel: '교환하기' },
      );
      if (!ok) return;
      const res = core.goals.redeem(state, reward.id);
      if (applyCoreResult(ctx, res)) {
        toastMsg(ctx, `${josa(`'${reward.name}'`, '을/를')} 교환했어요!`);
        rerender();
      }
    });

    const right = el('div', 'mgs-row-right');
    right.append(stampEl(reward.cost, { lack: !status.available, unit: '' }), btn);

    list.appendChild(
      listRow({
        title: reward.name,
        badge: status.completed ? el('span', 'mgs-pill green', '완료') : null,
        subtitle: status.reason || '지금 교환할 수 있어요.',
        right,
        disabled: !status.available,
      }),
    );
  }

  body.appendChild(list);
}

function renderEvalTab(body, ctx) {
  const { state, core } = ctx;
  const score = core.housing.houseScore(state);
  const rank = evaluateHouseRank(score);
  const pieces = state.house.rooms.flatMap((r) => r.items || []);
  const uniqueIds = new Set(pieces.map((p) => p.id));

  const card = el('div', 'mgs-card');
  const head = el('div', 'mgs-row-title');
  head.append(
    el('span', 'mgs-pill amber', `${rank.grade} 등급`),
    el('span', '', `${rank.title} (${formatNumber(score)}점)`),
  );
  card.append(
    head,
    el('div', 'mgs-row-sub', rank.comment),
    el('div', 'mgs-row-sub', `배치된 가구: 총 ${pieces.length}개 (서로 다른 종류 ${uniqueIds.size}종)`),
    el('div', 'mgs-row-sub', '점수 올리기 팁: 다양한 가구를 놓고, 같은 계열 세트 가구를 함께 두면 보너스 점수를 받아요!'),
  );
  body.appendChild(card);
}
