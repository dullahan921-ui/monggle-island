// 생물 도감 화면 (T-015) — 물고기·곤충 탭, 잡은 생물 상세, 미발견 실루엣, 이번 달 거르기

import { FISH } from '../../data/fish.js';
import { BUGS } from '../../data/bugs.js';
import { inMonths, month as getMonthOfDate } from '../../core/clock.js';
import {
  el,
  formatNumber,
  getNow,
  itemIconEl,
  openScreenPanel,
  tabsBar,
} from './common.js';

export const PLACE_LABELS = Object.freeze({
  river: '강',
  sea: '바다',
  pond: '연못',
  rivermouth: '강어귀',
  air: '풀밭 공중',
  flower: '꽃 위',
  tree: '나무 줄기',
  ground: '땅 위',
  rock: '바위 밑',
  beach: '해변',
  water: '물 위',
  weed: '잡초 위',
  none: '벌집(나무 흔들기)',
});

export const WEATHER_LABELS = Object.freeze({
  any: '모든 날씨',
  rain: '비 오는 날',
  dry: '맑음·흐림',
});

// 순수 도우미: 출현 시간대를 한국어로 표현
export function formatHoursKo(hours) {
  if (hours === 'all' || !Array.isArray(hours) || hours.length === 0) return '하루 종일';
  return hours.map(([s, e]) => (s === e ? '하루 종일' : `${s}시~${e}시`)).join(', ');
}

// 순수 도우미: 출현 달을 한국어로 표현
export function formatMonthsKo(months) {
  if (months === 'all' || !Array.isArray(months) || months.length === 0 || months.length >= 12) {
    return '연중';
  }
  const uniq = [...new Set(months)].filter((m) => m >= 1 && m <= 12);
  // 연속 구간인지(자정처럼 12->1 순환 포함) 확인
  let contiguous = true;
  for (let i = 1; i < uniq.length; i++) {
    const prev = uniq[i - 1];
    const cur = uniq[i];
    if ((prev % 12) + 1 !== cur) {
      contiguous = false;
      break;
    }
  }
  if (contiguous && uniq.length >= 3) {
    return `${uniq[0]}~${uniq[uniq.length - 1]}월`;
  }
  return uniq.map((m) => `${m}월`).join(', ');
}

// 순수 도우미: 이번 달 출현 필터링
export function filterDexEntries(list = [], { month = 1, onlyCurrentMonth = false } = {}) {
  if (!onlyCurrentMonth) return [...list];
  return list.filter((entry) => inMonths(month, entry.months));
}

export function open(ctx) {
  let activeTab = ctx?.extra === 'bug' || ctx?.extra?.tab === 'bug' ? 'bug' : 'fish';
  let onlyCurrentMonth = false;
  let selectedId = null;

  return openScreenPanel(ctx, {
    title: '생물 도감',
    onRender(body, { rerender }) {
      const { state, core } = ctx;
      const now = getNow(ctx);
      const currentMonth = core?.clock?.month ? core.clock.month(now) : getMonthOfDate(now);

      const catalog = activeTab === 'fish' ? FISH : BUGS;
      const dexMap = state.dex?.[activeTab] || {};
      const caughtTotal = catalog.filter((e) => Boolean(dexMap[e.id])).length;

      body.appendChild(
        tabsBar(
          [
            { id: 'fish', label: `물고기 (${FISH.filter((f) => Boolean(state.dex?.fish?.[f.id])).length}/${FISH.length})` },
            { id: 'bug', label: `곤충 (${BUGS.filter((b) => Boolean(state.dex?.bug?.[b.id])).length}/${BUGS.length})` },
          ],
          activeTab,
          (id) => {
            activeTab = id;
            selectedId = null;
            rerender();
          },
        ),
      );

      // 상단 필터 & 진행률
      const filterRow = el('div', 'mgs-filter-row');
      filterRow.appendChild(el('span', 'mgs-sub-count', `발견 ${caughtTotal} / ${catalog.length}종 · 현재 ${currentMonth}월`));

      const filterBtn = el(
        'button',
        'mgs-toggle-chip' + (onlyCurrentMonth ? ' active' : ''),
        onlyCurrentMonth ? `${currentMonth}월 출현만 보기 ✓` : `${currentMonth}월 출현만 보기`,
      );
      filterBtn.type = 'button';
      filterBtn.setAttribute('aria-pressed', onlyCurrentMonth ? 'true' : 'false');
      filterBtn.addEventListener('click', () => {
        onlyCurrentMonth = !onlyCurrentMonth;
        rerender();
      });
      filterRow.appendChild(filterBtn);
      body.appendChild(filterRow);

      const filtered = filterDexEntries(catalog, { month: currentMonth, onlyCurrentMonth });
      if (selectedId && !filtered.some((e) => e.id === selectedId)) {
        selectedId = null;
      }

      // 선택된 생물 상세 카드
      if (selectedId) {
        const entry = filtered.find((e) => e.id === selectedId);
        if (entry) {
          body.appendChild(renderDetailCard(entry, dexMap[entry.id], core, state, activeTab, currentMonth));
        }
      }

      if (filtered.length === 0) {
        body.appendChild(el('div', 'mgs-empty', '조건에 맞는 생물이 없어요.'));
        return;
      }

      // 도감 격자
      const grid = el('div', 'mgs-dex-grid');
      for (const entry of filtered) {
        const rec = dexMap[entry.id];
        const caught = Boolean(rec);
        const donated = Boolean(core?.museum?.isDonated?.(state, entry.id));

        const card = el(
          'button',
          'mgs-dex-card' + (caught ? '' : ' uncaught') + (entry.id === selectedId ? ' selected' : ''),
        );
        card.type = 'button';
        card.setAttribute('aria-label', caught ? entry.name : '미발견 생물');

        card.appendChild(itemIconEl(entry, 38, caught ? entry.name : '???'));
        card.appendChild(el('span', 'mgs-dex-name', caught ? entry.name : '???'));

        if (donated) {
          const badge = el('span', 'mgs-dex-donated', '기');
          badge.title = '박물관 기부 완료';
          card.appendChild(badge);
        }

        card.addEventListener('click', () => {
          selectedId = selectedId === entry.id ? null : entry.id;
          rerender();
        });
        grid.appendChild(card);
      }

      body.appendChild(grid);
    },
  });
}

function renderDetailCard(entry, rec, core, state, kind, currentMonth) {
  const caught = Boolean(rec);
  const donated = Boolean(core?.museum?.isDonated?.(state, entry.id));
  const box = el('div', 'mgs-detail-box');

  const head = el('div', 'mgs-detail-head');
  const iconBox = el('div', 'mgs-row-icon' + (caught ? '' : ' silhouette'));
  iconBox.appendChild(itemIconEl(entry, 36, caught ? entry.name : '???'));

  const info = el('div', 'mgs-row-main');
  const titleRow = el('div', 'mgs-row-title');
  titleRow.appendChild(el('span', '', caught ? entry.name : '???'));
  if (caught) {
    titleRow.appendChild(el('span', 'mgs-pill ' + (donated ? 'amber' : ''), donated ? '기부함' : '미기부'));
  }

  if (!caught) {
    const inThisMonth = inMonths(currentMonth, entry.months);
    info.append(
      titleRow,
      el('div', 'mgs-row-sub', inThisMonth ? '아직 잡지 못했어요. 이번 달에 섬 어딘가에 나타나요!' : '아직 잡지 못한 생물이에요.'),
    );
    head.append(iconBox, info);
    box.appendChild(head);
    return box;
  }

  const placeKey = kind === 'fish' ? entry.place : entry.spot;
  const statsParts = [`잡은 횟수 ${rec.count}회`];
  if (kind === 'fish' && Number.isFinite(rec.maxSize)) {
    statsParts.push(`최대 크기 ${rec.maxSize}cm`);
  }
  statsParts.push(`팔기 ${formatNumber(entry.sell)} 도토리`);
  info.append(titleRow, el('div', 'mgs-row-sub', statsParts.join(' · ')));
  head.append(iconBox, info);
  box.appendChild(head);

  const habitat = [
    `장소: ${PLACE_LABELS[placeKey] || placeKey}`,
    `시간: ${formatHoursKo(entry.hours)}`,
    `달: ${formatMonthsKo(entry.months)}`,
    `날씨: ${WEATHER_LABELS[entry.weather] || entry.weather}`,
  ].join(' · ');

  box.appendChild(el('div', 'mgs-detail-meta', habitat));
  if (entry.desc) {
    box.appendChild(el('div', 'mgs-detail-meta', entry.desc));
  }
  return box;
}
