// 새 게임 제목·캐릭터 만들기 화면 (T-015)

import { HAIR_COLORS, OUTFIT_COLORS, drawSprite } from '../../render/sprites.js';
import { restoreButton } from '../backup.js';
import { el, toastMsg } from './common.js';

export const HAIR_LABELS = ['밤색', '호박색', '먹색', '복숭아색'];
export const OUTFIT_LABELS = ['풀잎색', '하늘색', '산호색', '햇살색'];

export function validatePlayerName(raw) {
  const trimmed = String(raw ?? '').trim();
  const chars = Array.from(trimmed);
  if (chars.length === 0) {
    return { ok: false, name: '', error: '이름을 입력해 주세요. (1~8자)' };
  }
  if (chars.length > 8) {
    return { ok: false, name: chars.slice(0, 8).join(''), error: '이름은 8자까지 쓸 수 있어요.' };
  }
  return { ok: true, name: trimmed, error: '' };
}

export function open(ctx) {
  const mount = (typeof document !== 'undefined' && (document.getElementById('ui') || document.body)) || null;
  if (!mount) return { close() {} };

  const look = { hair: 0, outfit: 0, skin: 0 };
  const facings = ['down', 'right', 'up', 'left'];
  let facingIdx = 0;
  let closed = false;

  const overlay = el('div', 'mgs-newgame-overlay');
  const card = el('div', 'mgs-newgame-card');

  // 로고 (글자 + 도형)
  const logo = el('div', 'mgs-logo');
  const emblem = el('div', 'mgs-logo-emblem');
  emblem.append(el('div', 'mgs-logo-sun'), el('div', 'mgs-logo-leaf'), el('div', 'mgs-logo-hill'));
  const titleWrap = el('div', '');
  titleWrap.style.textAlign = 'center';
  titleWrap.append(
    el('h1', 'mgs-logo-title', '몽글섬'),
    el('p', 'mgs-logo-sub', '나만의 작은 섬으로 이사 가는 날'),
  );
  logo.append(emblem, titleWrap);

  const grid = el('div', 'mgs-newgame-grid');

  // 미리보기 캔버스
  const previewBox = el('div', 'mgs-preview-box');
  const canvas = document.createElement('canvas');
  canvas.className = 'mgs-preview-canvas';
  canvas.width = 224;
  canvas.height = 224;
  canvas.setAttribute('aria-label', '캐릭터 미리보기');
  const hint = el('span', 'mgs-preview-hint', '누르면 방향이 바뀌어요');
  previewBox.append(canvas, hint);

  function drawPreview() {
    const c = canvas.getContext('2d');
    if (!c) return;
    c.clearRect(0, 0, canvas.width, canvas.height);
    // 발밑 작은 풀밭 언덕
    c.fillStyle = '#9bd184';
    c.beginPath();
    c.ellipse(112, 186, 68, 22, 0, 0, Math.PI * 2);
    c.fill();
    drawSprite(
      c,
      { kind: 'player', look: { ...look }, facing: facings[facingIdx], walkPhase: 0 },
      112,
      174,
      112,
      { timeMs: 0, season: 'spring', light: 1 },
    );
  }

  canvas.addEventListener('click', () => {
    facingIdx = (facingIdx + 1) % facings.length;
    drawPreview();
  });

  // 폼 영역
  const formCol = el('div', 'mgs-list');

  // 이름 입력
  const nameField = el('div', 'mgs-field');
  const nameLabel = el('label', 'mgs-label', '이름 (1~8자)');
  nameLabel.htmlFor = 'mgs-player-name';
  const nameInput = el('input', 'mg-input');
  nameInput.id = 'mgs-player-name';
  nameInput.type = 'text';
  nameInput.maxLength = 8;
  nameInput.placeholder = '예: 민수, 보리';
  nameInput.autocomplete = 'off';
  const errEl = el('div', 'mgs-error', '');
  nameField.append(nameLabel, nameInput, errEl);

  // 머리색 4종
  const hairField = el('div', 'mgs-field');
  hairField.appendChild(el('span', 'mgs-label', '머리색'));
  const hairGrid = el('div', 'mgs-swatches');
  const hairBtns = HAIR_COLORS.slice(0, 4).map((hex, i) => {
    const btn = el('button', 'mgs-swatch' + (i === look.hair ? ' selected' : ''));
    btn.type = 'button';
    btn.setAttribute('aria-label', '머리색 ' + (HAIR_LABELS[i] || i + 1));
    const dot = el('span', 'mgs-swatch-dot');
    dot.style.background = hex;
    btn.appendChild(dot);
    btn.addEventListener('click', () => {
      look.hair = i;
      hairBtns.forEach((b, j) => b.classList.toggle('selected', j === i));
      drawPreview();
    });
    hairGrid.appendChild(btn);
    return btn;
  });
  hairField.appendChild(hairGrid);

  // 옷색 4종
  const outfitField = el('div', 'mgs-field');
  outfitField.appendChild(el('span', 'mgs-label', '옷색'));
  const outfitGrid = el('div', 'mgs-swatches');
  const outfitBtns = OUTFIT_COLORS.slice(0, 4).map((hex, i) => {
    const btn = el('button', 'mgs-swatch' + (i === look.outfit ? ' selected' : ''));
    btn.type = 'button';
    btn.setAttribute('aria-label', '옷색 ' + (OUTFIT_LABELS[i] || i + 1));
    const dot = el('span', 'mgs-swatch-dot');
    dot.style.background = hex;
    btn.appendChild(dot);
    btn.addEventListener('click', () => {
      look.outfit = i;
      outfitBtns.forEach((b, j) => b.classList.toggle('selected', j === i));
      drawPreview();
    });
    outfitGrid.appendChild(btn);
    return btn;
  });
  outfitField.appendChild(outfitGrid);

  formCol.append(nameField, hairField, outfitField);
  grid.append(previewBox, formCol);

  // 하단 시작 버튼
  const foot = el('div', 'mg-btn-row');
  if (ctx?.extra?.allowCancel) {
    const cancelBtn = el('button', 'mgs-btn', '돌아가기');
    cancelBtn.type = 'button';
    cancelBtn.addEventListener('click', () => close());
    foot.appendChild(cancelBtn);
  }

  const startBtn = el('button', 'mgs-btn primary', '섬으로 떠나기');
  startBtn.type = 'button';
  startBtn.style.flex = '1 1 auto';

  function close() {
    if (closed) return;
    closed = true;
    nameInput.blur();
    overlay.remove();
    ctx?.close?.();
  }

  function submit() {
    if (closed) return;
    const res = validatePlayerName(nameInput.value);
    if (!res.ok) {
      errEl.textContent = res.error;
      nameInput.focus();
      return;
    }
    errEl.textContent = '';
    if (typeof ctx?.game?.startNew !== 'function') {
      toastMsg(ctx, '새 게임 시작 기능은 준비 중이에요.');
      return;
    }
    close();
    ctx.game.startNew({ name: res.name, look: { ...look } });
  }

  nameInput.addEventListener('input', () => {
    if (errEl.textContent) errEl.textContent = '';
  });
  nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      submit();
    }
  });
  startBtn.addEventListener('click', submit);
  foot.appendChild(startBtn);

  card.append(logo, grid, foot);
  if (!ctx.extra?.allowCancel) card.append(restoreButton(ctx, close));
  overlay.appendChild(card);
  mount.appendChild(overlay);
  drawPreview();

  return { close, el: overlay };
}
