// UI 도구 모음 (DESIGN 5.1, 5.10, 8.5)
// createUI(root) 및 기본 싱글톤 내보내기:
// showDialog, toast, openPanel, confirm, promptText, itemGrid, hud, fade

import { getItem } from '../core/items.js';
import { iconDataURL } from '../render/icons.js';

const WEATHER_LABELS = {
  sunny: '☀',
  cloudy: '☁',
  rain: '☂',
  snow: '❄',
};

const SUNNY_TIME_ICONS = {
  dawn: '🌅',
  day: '☀',
  evening: '🌅',
  night: '🌙',
};

function resolveTimeOfDay(timeOfDay, hour) {
  if (timeOfDay) return timeOfDay;
  if (typeof hour === 'number' && Number.isFinite(hour)) {
    const h = ((Math.floor(hour) % 24) + 24) % 24;
    if (h >= 5 && h < 8) return 'dawn';
    if (h >= 8 && h < 17) return 'day';
    if (h >= 17 && h < 19) return 'evening';
    return 'night';
  }
  return 'day';
}

export function weatherIcon(weather, timeOfDay = undefined, hour = undefined) {
  if (weather === 'sunny') {
    const tod = resolveTimeOfDay(timeOfDay, hour);
    return SUNNY_TIME_ICONS[tod] || WEATHER_LABELS.sunny;
  }
  return WEATHER_LABELS[weather] || String(weather ?? '');
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

/**
 * pointerdown이 해당 요소에서 시작된 click만 처리한다(다른 곳에서 열린 직후 유령 클릭 방지).
 */
function onTapStartedInside(target, handler, { selfOnly = false } = {}) {
  let downStarted = false;
  target.addEventListener('pointerdown', (e) => {
    downStarted = selfOnly ? e.target === target : true;
  });
  target.addEventListener('pointercancel', () => {
    downStarted = false;
  });
  target.addEventListener('click', (e) => {
    const started = downStarted;
    downStarted = false;
    if (!started) return;
    if (selfOnly && e.target !== target) return;
    handler(e);
  });
}

export function itemGrid(slots = [], opts = {}) {
  const {
    onTap = null,
    selectedIndex = -1,
    getItem: getItemFn = getItem,
    showEmpty = true,
  } = opts;

  const grid = el('div', 'mg-item-grid');

  slots.forEach((slot, idx) => {
    if (!slot) {
      if (!showEmpty) return;
      const empty = el('div', 'mg-item-slot empty');
      empty.setAttribute('aria-label', '빈 칸');
      grid.appendChild(empty);
      return;
    }

    const meta = (slot.id && typeof getItemFn === 'function' ? getItemFn(slot.id) : null) || {};
    const icon = slot.icon || meta.icon || { shape: 'gift' };
    const name = slot.name || meta.name || slot.id || '';

    const btn = el('button', 'mg-item-slot' + (idx === selectedIndex ? ' selected' : ''));
    btn.type = 'button';
    btn.setAttribute('aria-label', name);

    const url = iconDataURL(icon, 36);
    if (url) {
      const img = document.createElement('img');
      img.className = 'mg-item-icon';
      img.src = url;
      img.alt = name;
      btn.appendChild(img);
    }

    const label = el('span', 'mg-item-name', name);
    btn.appendChild(label);

    if (typeof slot.qty === 'number' && slot.qty > 1) {
      btn.appendChild(el('span', 'mg-item-qty', slot.qty));
    }

    const maxDur = slot.maxDurability ?? meta.durability;
    if (typeof slot.durability === 'number' && maxDur > 0) {
      const pct = Math.max(0, Math.min(100, Math.round((slot.durability / maxDur) * 100)));
      const bar = el('div', 'mg-item-dur');
      const fill = document.createElement('span');
      fill.style.width = `${pct}%`;
      if (pct <= 25) fill.style.background = '#eb7a6b';
      bar.appendChild(fill);
      btn.appendChild(bar);
    }

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof onTap === 'function') onTap(slot, idx);
    });

    grid.appendChild(btn);
  });

  return grid;
}

export const TOAST_DEDUP_MS = 1500;
export const TOAST_MAX_VISIBLE = 2;

export function createUI(root, opts = {}) {
  const mount = root || (typeof document !== 'undefined' ? (document.getElementById('ui') || document.body) : null);
  const nowMs = typeof opts.now === 'function' ? opts.now : () => Date.now();

  // HUD
  const hudWrap = el('div', 'mg-hud');
  const timePill = el('div', 'mg-hud-pill');
  const weatherSpan = el('span', 'mg-hud-weather', '☀');
  const timeSpan = el('span', 'mg-hud-time', '12:00');
  const daySpan = el('span', 'mg-hud-day', '1/1 (월)');
  timePill.append(weatherSpan, timeSpan, daySpan);

  const statPill = el('div', 'mg-hud-pill');
  const coinsWrap = el('span', 'mg-hud-stat');
  coinsWrap.append(el('span', 'mg-hud-dot acorn'));
  const coinsSpan = el('span', '', '0');
  coinsWrap.append(coinsSpan);

  const stampsWrap = el('span', 'mg-hud-stat');
  stampsWrap.append(el('span', 'mg-hud-dot stamp'));
  const stampsSpan = el('span', '', '0');
  stampsWrap.append(stampsSpan);

  statPill.append(coinsWrap, el('span', '', '·'), stampsWrap);
  hudWrap.append(timePill, statPill);

  // 토스트 스택 & 페이드 덮개
  const toastStack = el('div', 'mg-toast-stack');
  toastStack.setAttribute('role','status');
  const fadeOverlay = el('div', 'mg-fade');

  if (mount) {
    mount.append(hudWrap, toastStack, fadeOverlay);
  }

  let activePanels = [];
  let activeDialog = null;

  function topLayer() { return activePanels[activePanels.length - 1]; }
  function pushLayer(handle) {
    if (topLayer()) topLayer().backdrop.inert = true;
    activePanels.push(handle);
    opts.onBlockChange?.(true);
  }
  function popLayer(handle) {
    activePanels = activePanels.filter(p => p !== handle);
    if (topLayer()) topLayer().backdrop.inert = false;
    opts.onBlockChange?.(isBlocking());
  }
  function removeLayer(backdrop) {
    const focus = document.activeElement;
    if (focus && backdrop.contains(focus)) focus.blur?.();
    backdrop.remove();
  }
  const recentToasts = new Map();
  const toastTimers = new Set();

  function positionToastStack() {
    if (!mount) return;
    if (hudWrap.style.display === 'none') {
      toastStack.style.top = '';
      return;
    }
    const rect = typeof hudWrap.getBoundingClientRect === 'function' ? hudWrap.getBoundingClientRect() : null;
    if (rect && rect.height > 0) {
      const bottom = Number.isFinite(rect.bottom) ? rect.bottom : (Number(rect.top || 0) + rect.height);
      if (bottom > 0) {
        toastStack.style.top = `${Math.round(bottom) + 8}px`;
        return;
      }
    }
    toastStack.style.top = '';
  }

  let lastWeather = 'sunny';
  let lastTimeOfDay = 'day';

  const hud = {
    el: hudWrap,
    update({ time, dayLabel, weather, timeOfDay, hour, coins, stamps } = {}) {
      if (time !== undefined) timeSpan.textContent = String(time);
      if (dayLabel !== undefined) daySpan.textContent = String(dayLabel);
      if (weather !== undefined) lastWeather = weather;
      if (timeOfDay !== undefined || hour !== undefined) {
        lastTimeOfDay = resolveTimeOfDay(timeOfDay, hour);
      }
      if (weather !== undefined || timeOfDay !== undefined || hour !== undefined) {
        weatherSpan.textContent = weatherIcon(lastWeather, lastTimeOfDay);
      }
      if (coins !== undefined) coinsSpan.textContent = Number(coins).toLocaleString();
      if (stamps !== undefined) stampsSpan.textContent = Number(stamps).toLocaleString();
      positionToastStack();
    },
    setVisible(flag) {
      hudWrap.style.display = flag ? 'flex' : 'none';
      positionToastStack();
    },
  };

  function toast(text, durationMs = 2400) {
    if (!mount) return;
    const msg = String(text ?? '');
    if (!msg) return;

    const current = nowMs();
    const prev = recentToasts.get(msg);
    if (prev !== undefined && current - prev < TOAST_DEDUP_MS) {
      return;
    }
    recentToasts.set(msg, current);
    if (recentToasts.size > 24) {
      for (const [key, ts] of recentToasts) {
        if (current - ts >= TOAST_DEDUP_MS) recentToasts.delete(key);
      }
    }

    positionToastStack();
    while (toastStack.children.length >= TOAST_MAX_VISIBLE) {
      toastStack.firstChild?.remove();
    }
    const item = el('div', 'mg-toast', msg);
    toastStack.appendChild(item);
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => item.classList.add('show'));
    } else {
      item.classList.add('show');
    }
    const t1 = setTimeout(() => {
      toastTimers.delete(t1);
      item.classList.remove('show');
      const t2 = setTimeout(() => {
        toastTimers.delete(t2);
        item.remove();
      }, 220);
      toastTimers.add(t2);
    }, durationMs);
    toastTimers.add(t1);
  }

  function showDialog({ speaker = '', lines = [], choices = null } = {}) {
    const list = (Array.isArray(lines) ? lines : [String(lines || '')]).filter((s) => s !== undefined && s !== null);
    if (!mount || list.length === 0) return Promise.resolve(0);

    // 기존 대화창이 있으면 정리
    if (activeDialog) {
      activeDialog.cancel();
    }

    return new Promise((resolve) => {
      const wrap = el('div', 'mg-dialog-wrap');
      const choicesBox = el('div', 'mg-dialog-choices');
      const box = el('div', 'mg-dialog');
      const speakerEl = speaker ? el('div', 'mg-dialog-speaker', speaker) : null;
      const textEl = el('div', 'mg-dialog-text', '');
      const nextEl = el('div', 'mg-dialog-next', '▼');

      if (speakerEl) box.appendChild(speakerEl);
      box.append(textEl, nextEl);
      wrap.append(choicesBox, box);
      mount.appendChild(wrap);

      let lineIdx = 0;
      let charIdx = 0;
      let typing = false;
      let timer = null;
      let choicesShown = false;
      let finished = false;

      function stopTimer() {
        if (timer !== null) {
          clearInterval(timer);
          timer = null;
        }
      }

      function cleanup(result) {
        if (finished) return;
        finished = true;
        stopTimer();
        window.removeEventListener('keydown', onKey);
        wrap.remove();
        if (activeDialog && activeDialog.wrap === wrap) activeDialog = null;
        opts.onBlockChange?.(isBlocking());
        resolve(result);
      }

      function showChoices() {
        if (choicesShown || !Array.isArray(choices) || choices.length === 0) return;
        choicesShown = true;
        nextEl.style.display = 'none';
        choicesBox.innerHTML = '';
        choices.forEach((ch, idx) => {
          const label = typeof ch === 'string' ? ch : (ch?.label || ch?.text || String(idx + 1));
          const btn = el('button', 'mg-choice-btn', label);
          btn.type = 'button';
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            cleanup(idx);
          });
          choicesBox.appendChild(btn);
        });
      }

      function startLine(idx) {
        stopTimer();
        lineIdx = idx;
        charIdx = 0;
        const full = String(list[lineIdx] || '');
        textEl.textContent = '';
        typing = true;
        nextEl.style.display = 'none';

        if (full.length === 0) {
          finishCurrentLine();
          return;
        }

        timer = setInterval(() => {
          charIdx++;
          textEl.textContent = full.slice(0, charIdx);
          if (charIdx >= full.length) {
            finishCurrentLine();
          }
        }, 26);
      }

      function finishCurrentLine() {
        stopTimer();
        typing = false;
        textEl.textContent = String(list[lineIdx] || '');
        const isLast = lineIdx >= list.length - 1;
        if (isLast && Array.isArray(choices) && choices.length > 0) {
          showChoices();
        } else {
          nextEl.style.display = 'block';
        }
      }

      function advance() {
        if (finished) return;
        if (typing) {
          finishCurrentLine();
          return;
        }
        if (lineIdx < list.length - 1) {
          startLine(lineIdx + 1);
          return;
        }
        if (Array.isArray(choices) && choices.length > 0) {
          showChoices();
          return;
        }
        cleanup(0);
      }

      function onKey(e) {
        if (e.defaultPrevented || topLayer() || e.repeat || choicesShown) return;
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyZ') {
          e.preventDefault();
          e.stopPropagation();
          advance();
        }
      }

      onTapStartedInside(box, (e) => {
        e.stopPropagation();
        advance();
      });
      window.addEventListener('keydown', onKey);

      activeDialog = { wrap, cancel: () => cleanup(-1) };
      opts.onBlockChange?.(true);
      startLine(0);
    });
  }

  function openPanel({ title = '', content = null, onClose = null } = {}) {
    if (!mount) return { close() {}, el: null, body: null, setTitle() {} };

    const backdrop = el('div', 'mg-panel-backdrop');
    const panel = el('div', 'mg-panel');
    const head = el('div', 'mg-panel-head');
    const titleEl = el('h2', 'mg-panel-title', title);
    const closeBtn = el('button', 'mg-panel-close', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', '닫기');
    const body = el('div', 'mg-panel-body');

    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-modal','true');
    panel.setAttribute('aria-label', title);
    head.append(titleEl, closeBtn);
    panel.append(head, body);
    backdrop.appendChild(panel);
    mount.appendChild(backdrop);

    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', onKey);
      removeLayer(backdrop);
      popLayer(handle);
      if (typeof onClose === 'function') onClose();
    }

    function onKey(e) {
      if (!e.defaultPrevented && !e.repeat && e.code === 'Escape' && topLayer() === handle) {
        e.preventDefault();
        close();
      }
    }

    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      close();
    });
    onTapStartedInside(backdrop, close, { selfOnly: true });
    window.addEventListener('keydown', onKey);

    const handle = {
      el: panel, body, backdrop, close,
      setTitle(t) {
        titleEl.textContent = String(t ?? '');
        panel.setAttribute('aria-label', titleEl.textContent);
      },
    };
    pushLayer(handle);
    try {
      if (typeof content === 'function') {
        const produced = content(body, close);
        if (produced instanceof Node) body.appendChild(produced);
      } else if (content instanceof Node) body.appendChild(content);
      else if (typeof content === 'string') body.textContent = content;
    } catch (error) {
      close();
      throw error;
    }
    return handle;
  }

  function confirm(text, opts = {}) {
    if (!mount) return Promise.resolve(false);
    const { okLabel = '확인', cancelLabel = '취소', danger = false } = opts;

    return new Promise((resolve) => {
      const backdrop = el('div', 'mg-panel-backdrop');
      backdrop.classList.add('mg-prompt-layer');
      const modal = el('div', 'mg-modal');
      const msg = el('p', 'mg-modal-text', text);
      const row = el('div', 'mg-btn-row');
      const cancelBtn = el('button', 'mg-btn', cancelLabel);
      cancelBtn.type = 'button';
      const okBtn = el('button', 'mg-btn ' + (danger ? 'mg-btn-danger' : 'mg-btn-primary'), okLabel);
      okBtn.type = 'button';

      row.append(cancelBtn, okBtn);
      modal.append(msg, row);
      backdrop.appendChild(modal);
      mount.appendChild(backdrop);

      modal.setAttribute('role','dialog');
      modal.setAttribute('aria-modal','true');
      modal.setAttribute('aria-label',text);
      const layer = { backdrop, close: () => finish(false) };
      pushLayer(layer);
      let done = false;
      function finish(val) {
        if (done) return;
        done = true;
        window.removeEventListener('keydown', onKey);
        removeLayer(backdrop);
        popLayer(layer);
        resolve(val);
      }

      function onKey(e) {
        if (topLayer() !== layer || e.defaultPrevented || e.isComposing || e.repeat) return;
        if (e.code === 'Escape') { e.preventDefault(); finish(false); }
        else if (!danger && e.code === 'Enter' && e.target?.tagName !== 'BUTTON') { e.preventDefault(); finish(true); }
      }

      cancelBtn.addEventListener('click', () => finish(false));
      okBtn.addEventListener('click', () => finish(true));
      onTapStartedInside(backdrop, () => finish(false), { selfOnly: true });
      window.addEventListener('keydown', onKey);
    });
  }

  function promptText(textOrOpts, defaultOrOpts = {}) {
    if (!mount) return Promise.resolve(null);
    const opts = typeof textOrOpts === 'object' && textOrOpts !== null
      ? textOrOpts
      : (typeof defaultOrOpts === 'string'
        ? { text: textOrOpts, defaultValue: defaultOrOpts }
        : { text: textOrOpts, ...defaultOrOpts });

    const {
      text = '',
      placeholder = '',
      defaultValue = '',
      maxLength = 64,
      okLabel = '확인',
      cancelLabel = '취소',
    } = opts;

    return new Promise((resolve) => {
      const backdrop = el('div', 'mg-panel-backdrop');
      backdrop.classList.add('mg-prompt-layer');
      const modal = el('div', 'mg-modal');
      if (text) modal.appendChild(el('p', 'mg-modal-text', text));

      const input = el('input', 'mg-input');
      input.type = 'text';
      input.value = String(defaultValue ?? '');
      if (placeholder) input.placeholder = placeholder;
      if (maxLength) input.maxLength = maxLength;

      const row = el('div', 'mg-btn-row');
      const cancelBtn = el('button', 'mg-btn', cancelLabel);
      cancelBtn.type = 'button';
      const okBtn = el('button', 'mg-btn mg-btn-primary', okLabel);
      okBtn.type = 'button';

      row.append(cancelBtn, okBtn);
      modal.append(input, row);
      backdrop.appendChild(modal);
      mount.appendChild(backdrop);

      input.focus();

      modal.setAttribute('role','dialog');
      modal.setAttribute('aria-modal','true');
      modal.setAttribute('aria-label',text);
      const layer = { backdrop, close: () => finish(null) };
      pushLayer(layer);
      let done = false;
      function finish(val) {
        if (done) return;
        done = true;
        window.removeEventListener('keydown', onKey);
        removeLayer(backdrop);
        popLayer(layer);
        resolve(val);
      }

      function onKey(e) {
        if (topLayer() !== layer || e.defaultPrevented || e.isComposing || e.repeat) return;
        if (e.code === 'Escape') { e.preventDefault(); finish(null); }
        else if (e.code === 'Enter' && e.target === input) { e.preventDefault(); finish(input.value); }
      }

      cancelBtn.addEventListener('click', () => finish(null));
      okBtn.addEventListener('click', () => finish(input.value));
      onTapStartedInside(backdrop, () => finish(null), { selfOnly: true });
      window.addEventListener('keydown', onKey);
    });
  }

  function wait(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  // fade(midFn, ms=280) | fade('out', ms) | fade('in', ms) | fade()
  async function fade(arg, durationMs = 280) {
    fadeOverlay.style.transitionDuration = `${durationMs}ms`;
    if (arg === 'out') {
      fadeOverlay.classList.add('active');
      await wait(durationMs);
      return;
    }
    if (arg === 'in') {
      fadeOverlay.classList.remove('active');
      await wait(durationMs);
      return;
    }
    fadeOverlay.classList.add('active');
    await wait(durationMs);
    try {
      if (typeof arg === 'function') await arg();
    } finally {
      fadeOverlay.classList.remove('active');
    }
    await wait(durationMs);
  }

  function isBlocking() {
    return Boolean(activeDialog) || activePanels.length > 0;
  }

  function destroy() {
    for (const id of toastTimers) clearTimeout(id);
    toastTimers.clear();
    if (activeDialog) activeDialog.cancel();
    for (const p of [...activePanels].reverse()) p.close();
    hudWrap.remove();
    toastStack.remove();
    fadeOverlay.remove();
  }

  return {
    showDialog,
    toast,
    openPanel,
    confirm,
    promptText,
    itemGrid,
    hud,
    fade,
    isBlocking,
    hasPanel: () => activePanels.length > 0,
    destroy,
  };
}

// 모듈 직접 import 방식 지원용 기본 싱글톤
let defaultUI = null;

export function initUI(root) {
  if (defaultUI) defaultUI.destroy();
  defaultUI = createUI(root);
  return defaultUI;
}

function getDefaultUI() {
  if (!defaultUI) defaultUI = createUI();
  return defaultUI;
}

export const showDialog = (opts) => getDefaultUI().showDialog(opts);
export const toast = (text, ms) => getDefaultUI().toast(text, ms);
export const openPanel = (opts) => getDefaultUI().openPanel(opts);
export const confirm = (text, opts) => getDefaultUI().confirm(text, opts);
export const promptText = (text, opts) => getDefaultUI().promptText(text, opts);
export const fade = (arg, ms) => getDefaultUI().fade(arg, ms);
export const hud = {
  update: (data) => getDefaultUI().hud.update(data),
  setVisible: (flag) => getDefaultUI().hud.setVisible(flag),
};
