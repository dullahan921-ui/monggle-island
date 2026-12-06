import { drawIcon as defaultDrawIcon } from '../render/icons.js';

// 터치 조이스틱 + 버튼 + 도구 고리 + 키보드 입력 (DESIGN 5.1, 8.5)
// createControls(root) -> { stick, isDown, on, off, speedClass, setToolRing, openToolRing, closeToolRing, isToolRingOpen, setActionHint, setLeftHanded, setVisible, destroy }

const ACTION_HINTS = {
  talk: '대화',
  pick: '줍기',
  shake: '흔들기',
  door: '들어가기',
  enter: '들어가기',
  exit: '나가기',
  dig: '파기',
  fish: '낚시',
  net: '잡기',
  chop: '치기',
  water: '물주기',
  craft: '만들기',
  storage: '보관함',
  read: '읽기',
  sit: '앉기',
  open: '열기',
  buy: '보기',
  donate: '기부',
};

const STICK_MAX_R = 44;
const STICK_DEADZONE = 0.1;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function isTypingTarget(target) {
  if (!target || !target.tagName) return false;
  const tag = target.tagName.toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable;
}

export function createControls(root, opts = {}) {
  const mount = root || document.body;
  const drawIconFn = opts.drawIcon || defaultDrawIcon;

  const stick = { x: 0, y: 0, mag: 0 };
  const listeners = new Map();
  const downState = { a: false, b: false, tool: false, menu: false };
  const keyState = { up: false, down: false, left: false, right: false, shift: false, slow: false };

  let leftHanded = false;
  let stickPointerId = null;
  let stickOrigin = { x: 0, y: 0 };
  let ringTools = [];
  let ringOpen = false;

  // DOM 구성
  const wrap = el('div', 'mg-controls');

  const stickZone = el('div', 'mg-stick-zone');
  const stickBase = el('div', 'mg-stick-base');
  const stickKnob = el('div', 'mg-stick-knob');
  stickBase.appendChild(stickKnob);
  wrap.appendChild(stickZone);
  wrap.appendChild(stickBase);

  const actions = el('div', 'mg-actions');
  const hintBubble = el('div', 'mg-action-hint');

  const btnA = el('button', 'mg-btn-circle mg-btn-a');
  btnA.type = 'button';
  btnA.setAttribute('aria-label', '행동 (A)');
  btnA.innerHTML = '<span>A</span><span class="mg-btn-sub">행동</span>';

  const btnB = el('button', 'mg-btn-circle mg-btn-b');
  btnB.type = 'button';
  btnB.setAttribute('aria-label', '달리기/취소 (B)');
  btnB.innerHTML = '<span>B</span><span class="mg-btn-sub">달리기</span>';

  const btnTool = el('button', 'mg-btn-circle mg-btn-tool');
  btnTool.type = 'button';
  btnTool.setAttribute('aria-label', '도구 고리');
  btnTool.innerHTML = '<span style="font-size:18px;line-height:1">○</span><span class="mg-btn-sub">도구</span>';

  actions.appendChild(hintBubble);
  actions.appendChild(btnA);
  actions.appendChild(btnB);
  actions.appendChild(btnTool);
  wrap.appendChild(actions);

  const btnMenu = el('button', 'mg-menu-btn');
  btnMenu.type = 'button';
  btnMenu.setAttribute('aria-label', '메뉴');
  btnMenu.innerHTML = '<div style="line-height:1">≡</div><span>메뉴</span>';
  wrap.appendChild(btnMenu);

  // 도구 고리(원형 메뉴)
  const ringBackdrop = el('div', 'mg-ring-backdrop');
  const ringBox = el('div', 'mg-ring');
  ringBackdrop.appendChild(ringBox);
  wrap.appendChild(ringBackdrop);

  mount.appendChild(wrap);

  function positionRestingStick() {
    const w = window.innerWidth || 390;
    const h = window.innerHeight || 844;
    const x = leftHanded ? w - 82 : 82;
    const y = h - 94;
    stickOrigin = { x, y };
    stickBase.style.left = `${x}px`;
    stickBase.style.top = `${y}px`;
    stickKnob.style.transform = 'translate(-50%, -50%)';
  }
  positionRestingStick();

  // 이벤트 발행/구독
  function emit(event, ...args) {
    const set = listeners.get(event);
    if (!set) return;
    for (const fn of [...set]) fn(...args);
  }

  function on(event, fn) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(fn);
    return () => off(event, fn);
  }

  function off(event, fn) {
    listeners.get(event)?.delete(fn);
  }

  function isDown(btn) {
    if (btn === 'run') return downState.b || keyState.shift;
    if (btn === 'b') return downState.b || keyState.shift;
    return !!downState[btn];
  }

  function speedClass() {
    if (downState.b || keyState.shift) return 'run';
    if (stick.mag > 0 && stick.mag < 0.55) return 'sneak';
    return 'walk';
  }

  // 조이스틱 갱신
  function updateTouchStick(clientX, clientY) {
    const dx = clientX - stickOrigin.x;
    const dy = clientY - stickOrigin.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, STICK_MAX_R);
    const nx = dist > 0 ? dx / dist : 0;
    const ny = dist > 0 ? dy / dist : 0;
    const rawMag = clamped / STICK_MAX_R;

    stickKnob.style.transform = `translate(calc(-50% + ${nx * clamped}px), calc(-50% + ${ny * clamped}px))`;

    if (rawMag < STICK_DEADZONE) {
      stick.x = 0;
      stick.y = 0;
      stick.mag = 0;
    } else {
      stick.x = nx * rawMag;
      stick.y = ny * rawMag;
      stick.mag = rawMag;
    }
  }

  function updateKeyboardStick() {
    if (stickPointerId !== null) return; // 터치가 우선
    let kx = (keyState.right ? 1 : 0) - (keyState.left ? 1 : 0);
    let ky = (keyState.down ? 1 : 0) - (keyState.up ? 1 : 0);
    if (kx === 0 && ky === 0) {
      stick.x = 0;
      stick.y = 0;
      stick.mag = 0;
      stickKnob.style.transform = 'translate(-50%, -50%)';
      stickBase.classList.remove('active');
      return;
    }
    const len = Math.hypot(kx, ky);
    const mag = keyState.slow ? 0.4 : 1;
    stick.x = (kx / len) * mag;
    stick.y = (ky / len) * mag;
    stick.mag = mag;
    stickBase.classList.add('active');
    stickKnob.style.transform = `translate(calc(-50% + ${stick.x * STICK_MAX_R}px), calc(-50% + ${stick.y * STICK_MAX_R}px))`;
  }

  function onStickDown(e) {
    if (stickPointerId !== null) return;
    e.preventDefault();
    stickPointerId = e.pointerId;
    try { stickZone.setPointerCapture(e.pointerId); } catch {}

    const w = window.innerWidth || 390;
    const h = window.innerHeight || 844;
    const pad = 58;
    const ox = Math.max(pad, Math.min(w - pad, e.clientX));
    const oy = Math.max(pad + 56, Math.min(h - pad, e.clientY));
    stickOrigin = { x: ox, y: oy };
    stickBase.style.left = `${ox}px`;
    stickBase.style.top = `${oy}px`;
    stickBase.classList.add('active');
    updateTouchStick(e.clientX, e.clientY);
  }

  function onStickMove(e) {
    if (e.pointerId !== stickPointerId) return;
    e.preventDefault();
    updateTouchStick(e.clientX, e.clientY);
  }

  function resetStick() {
    stickPointerId = null;
    stick.x = stick.y = stick.mag = 0;
    stickBase.classList.remove('active');
    positionRestingStick();
  }

  function onStickUp(e) {
    if (e.pointerId === stickPointerId) resetStick();
  }

  stickZone.addEventListener('pointerdown', onStickDown);
  stickZone.addEventListener('pointermove', onStickMove);
  stickZone.addEventListener('pointerup', onStickUp);
  stickZone.addEventListener('pointercancel', onStickUp);

  // 버튼 바인딩 (멀티터치 대응)
  function bindButton(btnEl, keyName, onPress) {
    const activeIds = new Set();
    const reset = () => {
      activeIds.clear();
      downState[keyName] = false;
      btnEl.classList.remove('pressed');
    };
    const down = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const firstPointer = activeIds.size === 0;
      activeIds.add(e.pointerId);
      try { btnEl.setPointerCapture(e.pointerId); } catch {}
      downState[keyName] = true;
      btnEl.classList.add('pressed');
      if (firstPointer) onPress();
    };
    const up = (e) => {
      if (activeIds.delete(e.pointerId) && activeIds.size === 0) reset();
    };
    btnEl.addEventListener('pointerdown', down);
    btnEl.addEventListener('pointerup', up);
    btnEl.addEventListener('pointercancel', up);
    btnEl.addEventListener('lostpointercapture', up);
    const unbind = () => {
      btnEl.removeEventListener('pointerdown', down);
      btnEl.removeEventListener('pointerup', up);
      btnEl.removeEventListener('pointercancel', up);
      btnEl.removeEventListener('lostpointercapture', up);
    };
    return { reset, unbind };
  }

  const buttonBindings = [
    bindButton(btnA, 'a', () => emit('a')),
    bindButton(btnB, 'b', () => emit('b')),
    bindButton(btnTool, 'tool', () => {
      emit('tool');
      toggleToolRing();
    }),
    bindButton(btnMenu, 'menu', () => emit('menu')),
  ];

  function resetButtons() {
    for (const binding of buttonBindings) binding.reset();
  }

  // 도구 고리 렌더링
  function renderToolRing() {
    ringBox.innerHTML = '';

    const centerBtn = el('button', 'mg-ring-center', '맨손');
    centerBtn.type = 'button';
    centerBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeToolRing();
      emit('toolSelect', null, -1);
    });
    ringBox.appendChild(centerBtn);

    const list = ringTools.slice(0, 8);
    const n = list.length;
    if (n === 0) {
      centerBtn.textContent = '도구 없음';
      return;
    }

    const radius = 94;
    const cx = 130;
    const cy = 130;

    list.forEach((tool, idx) => {
      const angle = -Math.PI / 2 + (idx / n) * Math.PI * 2;
      const sx = cx + Math.cos(angle) * radius;
      const sy = cy + Math.sin(angle) * radius;

      const slot = el('button', 'mg-ring-slot' + (tool.equipped ? ' equipped' : ''));
      slot.type = 'button';
      slot.style.left = `${sx}px`;
      slot.style.top = `${sy}px`;
      slot.setAttribute('aria-label', tool.name || tool.id || `도구 ${idx + 1}`);

      if (tool.iconUrl) {
        const img = document.createElement('img');
        img.src = tool.iconUrl;
        img.alt = tool.name || '';
        slot.appendChild(img);
      } else if (tool.icon && drawIconFn) {
        const c = document.createElement('canvas');
        c.width = 60;
        c.height = 60;
        const cctx = c.getContext('2d');
        if (cctx) drawIconFn(cctx, tool.icon, 4, 4, 52);
        slot.appendChild(c);
      }

      const nameEl = el('span', 'mg-ring-slot-name', tool.name || tool.id || '도구');
      slot.appendChild(nameEl);

      slot.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeToolRing();
        emit('toolSelect', tool, idx);
      });

      ringBox.appendChild(slot);
    });
  }

  function setToolRing(tools, options = {}) {
    ringTools = Array.isArray(tools) ? [...tools] : [];
    // 현재 장착된 도구 표시를 도구 버튼에도 반영
    const equipped = ringTools.find((t) => t && t.equipped);
    const labelEl = btnTool.querySelector('.mg-btn-sub');
    if (labelEl) {
      labelEl.textContent = equipped ? (equipped.shortName || equipped.name || '도구').slice(0, 4) : '도구';
    }
    if (options.open === true) openToolRing();
    else if (options.open === false) closeToolRing();
    else if (ringOpen) renderToolRing();
  }

  function openToolRing() {
    ringOpen = true;
    renderToolRing();
    ringBackdrop.classList.add('open');
  }

  function closeToolRing() {
    ringOpen = false;
    ringBackdrop.classList.remove('open');
  }

  function toggleToolRing() {
    if (ringOpen) closeToolRing();
    else openToolRing();
  }

  function onRingBackdropDown(e) {
    if (e.target === ringBackdrop) {
      e.preventDefault();
      closeToolRing();
    }
  }
  ringBackdrop.addEventListener('pointerdown', onRingBackdropDown);

  // 상호작용 힌트
  function setActionHint(kind) {
    if (!kind) {
      hintBubble.classList.remove('show');
      hintBubble.textContent = '';
      return;
    }
    hintBubble.textContent = ACTION_HINTS[kind] || String(kind);
    hintBubble.classList.add('show');
  }

  function setLeftHanded(flag) {
    leftHanded = !!flag;
    wrap.classList.toggle('left-handed', leftHanded);
    if (stickPointerId === null) positionRestingStick();
  }

  function setVisible(flag) {
    resetButtons();
    resetStick();
    wrap.classList.toggle('hidden', !flag);
  }

  // 키보드 지원 (방향키/WASD, Z=A, X=B, Shift=달리기, Tab=도구, Esc=메뉴)
  function onKeyDown(e) {
    if (isTypingTarget(e.target)) return;
    switch (e.code) {
      case 'ArrowUp':
      case 'KeyW':
        keyState.up = true;
        updateKeyboardStick();
        break;
      case 'ArrowDown':
      case 'KeyS':
        keyState.down = true;
        updateKeyboardStick();
        break;
      case 'ArrowLeft':
      case 'KeyA':
        keyState.left = true;
        updateKeyboardStick();
        break;
      case 'ArrowRight':
      case 'KeyD':
        keyState.right = true;
        updateKeyboardStick();
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        keyState.shift = true;
        btnB.classList.add('pressed');
        break;
      case 'AltLeft':
      case 'AltRight':
      case 'ControlLeft':
      case 'ControlRight':
        keyState.slow = true;
        updateKeyboardStick();
        break;
      case 'KeyZ':
      case 'Space':
      case 'Enter':
        if (!e.repeat) {
          downState.a = true;
          btnA.classList.add('pressed');
          emit('a');
        }
        break;
      case 'KeyX':
        if (!e.repeat) {
          downState.b = true;
          btnB.classList.add('pressed');
          emit('b');
        }
        break;
      case 'Tab':
        e.preventDefault();
        if (!e.repeat) {
          emit('tool');
          toggleToolRing();
        }
        break;
      case 'Escape':
        if (!e.repeat) {
          if (ringOpen) closeToolRing();
          else emit('menu');
        }
        break;
      default:
        break;
    }
  }

  function onKeyUp(e) {
    switch (e.code) {
      case 'ArrowUp':
      case 'KeyW':
        keyState.up = false;
        updateKeyboardStick();
        break;
      case 'ArrowDown':
      case 'KeyS':
        keyState.down = false;
        updateKeyboardStick();
        break;
      case 'ArrowLeft':
      case 'KeyA':
        keyState.left = false;
        updateKeyboardStick();
        break;
      case 'ArrowRight':
      case 'KeyD':
        keyState.right = false;
        updateKeyboardStick();
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        keyState.shift = false;
        if (!downState.b) btnB.classList.remove('pressed');
        break;
      case 'AltLeft':
      case 'AltRight':
      case 'ControlLeft':
      case 'ControlRight':
        keyState.slow = false;
        updateKeyboardStick();
        break;
      case 'KeyZ':
      case 'Space':
      case 'Enter':
        downState.a = false;
        btnA.classList.remove('pressed');
        break;
      case 'KeyX':
        downState.b = false;
        if (!keyState.shift) btnB.classList.remove('pressed');
        break;
      default:
        break;
    }
  }

  function onResize() {
    if (stickPointerId === null) positionRestingStick();
  }

  function onBlur() {
    keyState.up = keyState.down = keyState.left = keyState.right = keyState.shift = keyState.slow = false;
    resetButtons();
    resetStick();
  }

  function onVisibilityChange() {
    if (document.hidden) onBlur();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', onResize);
  window.addEventListener('blur', onBlur);
  document.addEventListener('visibilitychange', onVisibilityChange);

  function destroy() {
    for (const binding of buttonBindings) binding.unbind();
    stickZone.removeEventListener('pointerdown', onStickDown);
    stickZone.removeEventListener('pointermove', onStickMove);
    stickZone.removeEventListener('pointerup', onStickUp);
    stickZone.removeEventListener('pointercancel', onStickUp);
    ringBackdrop.removeEventListener('pointerdown', onRingBackdropDown);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('blur', onBlur);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    wrap.remove();
  }

  return {
    stick,
    isDown,
    on,
    off,
    speedClass,
    setToolRing,
    openToolRing,
    closeToolRing,
    isToolRingOpen: () => ringOpen,
    setActionHint,
    setLeftHanded,
    setVisible,
    destroy,
  };
}
