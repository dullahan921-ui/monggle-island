// 메뉴 화면 공통 도우미 (목록 행, 탭, 수량 고르기, 도토리·별도장 표시, 이벤트 적용)

import { getItem } from '../../core/items.js';
import { iconDataURL } from '../../render/icons.js';

export const CATEGORY_LABELS = Object.freeze({
  fish: '물고기',
  bug: '곤충',
  fossil: '화석',
  material: '재료',
  fruit: '과일',
  tool: '도구',
  flower: '꽃',
  seed: '씨앗·묘목',
  shell: '조개',
  furniture: '가구',
  wallpaper: '벽지',
  floor: '바닥',
  recipe: '제작법',
  misc: '잡화',
});

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

export function getNow(ctx) {
  if (typeof ctx?.now === 'function') return ctx.now();
  if (ctx?.now instanceof Date) return ctx.now;
  return new Date();
}

export function getItemMeta(ctx, id) {
  if (!id) return null;
  const fn = ctx?.core?.items?.getItem || getItem;
  return fn(id) || null;
}

export function formatNumber(n) {
  return Number(n || 0).toLocaleString('ko-KR');
}

export function priceEl(amount, opts = {}) {
  const { lack = false, unit = '도토리', kind = 'acorn' } = opts;
  const wrap = el('span', 'mgs-price' + (lack ? ' lack' : ''));
  const dot = el('span', 'mg-hud-dot ' + (kind === 'stamp' ? 'stamp' : 'acorn'));
  const num = el('span', '', formatNumber(amount) + (unit ? ' ' + unit : ''));
  wrap.append(dot, num);
  return wrap;
}

export function stampEl(amount, opts = {}) {
  return priceEl(amount, { ...opts, kind: 'stamp', unit: opts.unit ?? '별도장' });
}

export function currencyBar(state, extraRight = null) {
  const bar = el('div', 'mgs-top-bar');
  const cur = el('div', 'mgs-currencies');

  const coins = el('span', 'mgs-badge-val');
  coins.append(el('span', 'mg-hud-dot acorn'), el('span', '', `${formatNumber(state?.player?.coins)} 도토리`));

  const stamps = el('span', 'mgs-badge-val');
  stamps.append(el('span', 'mg-hud-dot stamp'), el('span', '', `${formatNumber(state?.player?.stamps)} 별도장`));

  cur.append(coins, stamps);
  bar.appendChild(cur);

  if (extraRight instanceof Node) {
    bar.appendChild(extraRight);
  } else if (typeof extraRight === 'string' && extraRight) {
    bar.appendChild(el('span', 'mgs-sub-count', extraRight));
  }
  return bar;
}

export function itemIconEl(itemOrIcon, size = 34, alt = '') {
  const icon = itemOrIcon?.icon || itemOrIcon || { shape: 'gift' };
  const url = iconDataURL(icon, size);
  if (url) {
    const img = document.createElement('img');
    img.src = url;
    img.alt = alt || itemOrIcon?.name || '';
    img.width = size;
    img.height = size;
    return img;
  }
  return el('span', '', '•');
}

export function tabsBar(tabs, activeId, onChange) {
  const bar = el('div', 'mgs-tabs');
  bar.setAttribute('role', 'tablist');
  for (const tab of tabs) {
    const btn = el('button', 'mgs-tab' + (tab.id === activeId ? ' active' : ''), tab.label);
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', tab.id === activeId ? 'true' : 'false');
    btn.addEventListener('click', () => {
      if (tab.id !== activeId) onChange(tab.id);
    });
    bar.appendChild(btn);
  }
  return bar;
}

export function listRow({
  icon = null,
  silhouette = false,
  title = '',
  badge = null,
  subtitle = '',
  subNode = null,
  right = null,
  disabled = false,
  selected = false,
  onClick = null,
} = {}) {
  const cls = [
    'mgs-row',
    onClick && !disabled ? 'clickable' : '',
    selected ? 'selected' : '',
    disabled ? 'disabled' : '',
  ].filter(Boolean).join(' ');

  const row = el('div', cls);

  if (icon !== null) {
    const iconBox = el('div', 'mgs-row-icon' + (silhouette ? ' silhouette' : ''));
    if (icon instanceof Node) iconBox.appendChild(icon);
    else iconBox.appendChild(itemIconEl(icon, 34, title));
    row.appendChild(iconBox);
  }

  const main = el('div', 'mgs-row-main');
  const titleEl = el('div', 'mgs-row-title');
  titleEl.appendChild(el('span', '', title));
  if (badge instanceof Node) {
    titleEl.appendChild(badge);
  } else if (typeof badge === 'string' && badge) {
    titleEl.appendChild(el('span', 'mgs-pill', badge));
  }
  main.appendChild(titleEl);

  if (subtitle) {
    main.appendChild(el('div', 'mgs-row-sub', subtitle));
  }
  if (subNode instanceof Node) {
    main.appendChild(subNode);
  }
  row.appendChild(main);

  if (right instanceof Node) {
    const r = el('div', 'mgs-row-right');
    r.appendChild(right);
    row.appendChild(r);
  }

  if (typeof onClick === 'function' && !disabled) {
    row.addEventListener('click', (e) => {
      if (e.target.closest('button, input, textarea, select')) return;
      onClick(e);
    });
  }

  return row;
}

export function qtyPicker({ min = 1, max = 1, value = 1, onChange } = {}) {
  const safeMin = Math.max(1, min);
  const safeMax = Math.max(safeMin, max);
  let current = Math.min(safeMax, Math.max(safeMin, value));

  const wrap = el('div', 'mgs-qty');
  const minus = el('button', 'mgs-qty-btn', '−');
  minus.type = 'button';
  minus.setAttribute('aria-label', '수량 줄이기');

  const valEl = el('span', 'mgs-qty-val', String(current));

  const plus = el('button', 'mgs-qty-btn', '+');
  plus.type = 'button';
  plus.setAttribute('aria-label', '수량 늘리기');

  function sync() {
    valEl.textContent = String(current);
    minus.disabled = current <= safeMin;
    plus.disabled = current >= safeMax;
  }

  minus.addEventListener('click', (e) => {
    e.stopPropagation();
    if (current > safeMin) {
      current--;
      sync();
      onChange?.(current);
    }
  });
  plus.addEventListener('click', (e) => {
    e.stopPropagation();
    if (current < safeMax) {
      current++;
      sync();
      onChange?.(current);
    }
  });

  sync();
  wrap.append(minus, valEl, plus);
  return wrap;
}

export function applyCoreResult(ctx, result, opts = {}) {
  const { skipSave = false } = opts;
  const events = Array.isArray(result?.events) ? result.events : [];
  if (events.length > 0) {
    if (typeof ctx?.game?.applyEvents === 'function') {
      ctx.game.applyEvents(events);
    } else if (typeof ctx?.ui?.toast === 'function') {
      for (const ev of events) {
        if (ev.type === 'msg' && ev.text) ctx.ui.toast(ev.text);
        else if (ev.type === 'full') ctx.ui.toast('가방이 가득 찼어요.');
      }
    }
  }
  if (result?.ok) {
    ctx?.refresh?.();
    if (!skipSave) ctx?.save?.();
  }
  return Boolean(result?.ok);
}

export function toastMsg(ctx, text) {
  if (typeof ctx?.ui?.toast === 'function') ctx.ui.toast(text);
}

export function openScreenPanel(ctx, { title, onRender, onClose } = {}) {
  let closed = false;
  let bodyEl = null;

  const handle = ctx.ui.openPanel({
    title,
    onClose() {
      if (closed) return;
      closed = true;
      try { onClose?.(); } finally { ctx?.close?.(); }
    },
  });

  if (handle?.el) {
    handle.el.classList.add('mgs-panel');
    if (ctx.backToMenu) {
      const back = el('button','mg-menu-back','‹ 메뉴');
      back.type = 'button';
      back.addEventListener('click', ctx.backToMenu);
      handle.el.querySelector('.mg-panel-head').prepend(back);
    }
  }
  bodyEl = handle?.body || null;

  function rerender() {
    if (!bodyEl || closed) return;
    const prevTop = bodyEl.scrollTop;
    const scrollChild = bodyEl.querySelector?.('.mgs-scroll-list, .mgs-dex-grid, .mgs-bag-grid');
    const prevChildTop = scrollChild ? scrollChild.scrollTop : 0;
    bodyEl.innerHTML = '';
    onRender?.(bodyEl, { rerender, close: handle.close, setTitle: handle.setTitle });
    bodyEl.scrollTop = prevTop;
    const nextScrollChild = bodyEl.querySelector?.('.mgs-scroll-list, .mgs-dex-grid, .mgs-bag-grid');
    if (nextScrollChild) nextScrollChild.scrollTop = prevChildTop;
  }

  try { rerender(); }
  catch (error) { handle.close(); throw error; }
  return { ...handle, rerender };
}

// 방에서 가구를 놓을 수 있는 첫 번째 빈 칸을 찾는다 (bag / decorate 공용 순수 도우미)
export function findFreeFurnitureSpot(room, item, getItemFn = getItem) {
  if (!room || !item || item.category !== 'furniture') return null;
  const [w, h] = item.size || [1, 1];
  const isWall = Boolean(item.wall);

  const overlaps = (x, y) => (room.items || []).some((other) => {
    const meta = getItemFn(other.id);
    if (!meta || Boolean(meta.wall) !== isWall) return false;
    const [rawW, rawH] = meta.size || [1, 1];
    const [ow, oh] = (other.rot || 0) % 2 ? [rawH, rawW] : [rawW, rawH];
    return !(x + w <= other.x || other.x + ow <= x || y + h <= other.y || other.y + oh <= y);
  });

  const maxY = isWall ? 0 : room.h - h;
  for (let y = 0; y <= maxY; y++) {
    for (let x = 0; x <= room.w - w; x++) {
      if (!overlaps(x, y)) return { x, y };
    }
  }
  return null;
}

export function countUsedSlots(slots = []) {
  let n = 0;
  for (const s of slots) if (s) n++;
  return n;
}
