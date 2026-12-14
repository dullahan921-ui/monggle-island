import * as core from '../core/index.js';
import * as audio from '../audio/audio.js';
import { createRenderer } from '../render/renderer.js';
import { createControls } from '../input/controls.js';
import { createUI } from '../ui/kit.js';
import { finishTutorial, tutorialHint } from './tutorial.js';
import { bindDecoration } from './decorate.js';
import { createResidents } from './villagers-play.js';
import { spawnShadows, moveShadows } from './fish-shadows.js';
import { updateCast } from './fishing-play.js';
import { spawnBugs, updateBugs, releaseWasp } from './bugs-play.js';
import { actionHint, bindProgress, dropFromBag, newIsland, performAction, prepareState, runClock, targetFor } from './actions.js';
import { canStep, changeScene, drawSceneSprite, interior } from './scenes.js';
import { movePlayer } from './player.js';
import { buildView } from './view.js';
import { setupRoute } from './route.js';
import { createScreens } from './screens.js';

export function gameClock(value, realTime = Date.now) {
  const start = Date.parse(value);
  const offset = Number.isFinite(start) ? start - realTime() : 0;
  return () => new Date(realTime() + offset);
}

function debugTools(game, setTime, runDay) {
  function state() {
    if (!game.state) throw new Error('먼저 섬에 도착해 주세요.');
    return game.state;
  }
  return {
    get state() { return game.state; },
    teleport(x, y) {
      const s = state();
      const { w, h } = interior(s)?.room ?? s.world;
      if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x >= w || y >= h)
        throw new RangeError('장면 안의 좌표를 입력해 주세요.');
      Object.assign(s.player, { x, y });
      game.view = null;
      game.resetWildlife();
      game.refresh();
    },
    goto(scene) {
      const s = state();
      if (scene !== 'island' && !s.world.buildings.some(b => b.scene === scene) &&
          !['museum:fish', 'museum:bug', 'museum:fossil'].includes(scene))
        throw new RangeError('알 수 없는 장면이에요.');
      game.screens.close();
      return changeScene(game, scene, { ignoreHours: true });
    },
    give(id, qty = 1) {
      const bag = state().player.inventory;
      if (!core.items.getItem(id) || !Number.isSafeInteger(qty) || qty < 1)
        throw new RangeError('아이템 ID와 양의 정수 수량을 입력해 주세요.');
      const added = qty - core.inventory.addItem(bag, id, qty);
      game.refresh();
      return added;
    },
    setTime,
    coins(n) {
      if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('0 이상의 정수를 입력해 주세요.');
      state().player.coins = n;
      game.refresh();
    },
    finishTutorial() {
      game.applyEvents(finishTutorial(state()));
    },
    runDay() { state(); return runDay(); },
    snapshot() {
      const { scene, gallery, x, y, inventory } = state().player;
      return JSON.stringify({ scene: gallery ? 'museum:' + gallery : scene, x, y, bag: inventory.filter(Boolean) });
    }
  };
}

export function createGame({ canvas, root, storage, now: clock = gameClock(), testTime = false, debug = false }) {
  const now = () => clock();
  const store = typeof storage.load === 'function' ? storage : core.save.createStorage(storage);
  const controls = createControls(root);
  const ui = createUI(root, { onBlockChange(blocked) {
    controls.setVisible(!blocked && !!game.state && !game.screens?.name);
  } });
  const renderer = createRenderer(canvas, {drawSprite:drawSceneSprite});
  const game = { state: null, controls, ui, core, audio, now, canvas, renderer, save, refresh,
    loadState, startNew, resetGame, equipTool, equip: equipTool, applySettings, busy: false,
    get equippedSlot() { return game.state?.player.equippedSlot ?? -1; },
    get tool() { const p = game.state?.player; return core.items.getItem(p?.inventory[game.equippedSlot]?.id)?.toolType; }
  };
  let residents = createResidents();
  let hourBucket, halfHourBucket, bugOrigin, wildlifeElapsed = 0;
  function populate(date) {
    if (game.state.player.scene !== 'island') return;
    const half = Math.floor(date.getTime() / 1800000), hour = Math.floor(half / 2);
    if (half !== halfHourBucket) {
      game.bugs = spawnBugs(game.state, date, Math.random, viewport);
      bugOrigin = { x:game.state.player.x, y:game.state.player.y };
      halfHourBucket = half;
      wildlifeElapsed = 0;
    }
    if (hour !== hourBucket && !game.fishing) { game.shadows = spawnShadows(game.state, date); hourBucket = hour; }
  }
  game.resetWildlife = () => {
    hourBucket = halfHourBucket = undefined;
    game.fishing = null;
    game.shadows = [];
    game.bugs = [];
    populate(now());
  };
  game.releaseWasp = e => releaseWasp(game, e);
  bindProgress(game);
  game.dropFromBag = idx => dropFromBag(game, idx);
  const screens = game.screens = createScreens(game);
  game.openScreen = screens.openScreen;
  bindDecoration(game);
  const guide = document.createElement('div');
  guide.className = 'mg-hud-pill';
  guide.style.flexBasis = '100%';
  guide.setAttribute('role','status');
  ui.hud.el.append(guide);
  const updateRoute = setupRoute(game);
  let viewport = renderer.resize();
  let frameId, previous, minute, walkPhase = 0;
  let saveTimer, lastPanelDraw = -Infinity;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (!game.state || testTime) return false;
    try {
      store.save(game.state);
      game.lastSave = Date.now();
      return true;
    } catch {
      game.lastSave = null;
      ui.toast('저장하지 못했어요. 설정에서 섬을 파일로 백업해 주세요.');
      return false;
    }
  }
  game.scheduleSave = () => {
    if (!saveTimer && game.state && !testTime) saveTimer = setTimeout(save, 800);
  };
  function applySettings() {
    const settings = game.state.settings;
    audio.setEnabled(settings);
    controls.setLeftHanded(settings.leftHanded);
    audio.setMusic(settings.music && !document.hidden ? core.clock.timeOfDay(now()) : null);
  }
  function refresh() {
    const s = game.state;
    ui.hud.setVisible(Boolean(s));
    if (!s) return;
    const date = now();
    guide.textContent = tutorialHint(s);
    guide.style.display = guide.textContent ? '' : 'none';
    ui.hud.update({ time: date.toLocaleTimeString('ko-KR', {hour:'2-digit',minute:'2-digit'}),
      dayLabel: core.clock.gameDayKey(date), weather: s.day.weather, timeOfDay: core.clock.timeOfDay(date),
      coins: s.player.coins, stamps: s.player.stamps });
    if (!game.tool) s.player.equippedSlot = -1;
    controls.setToolRing(s.player.inventory.flatMap((slot, idx) => {
      const item = core.items.getItem(slot?.id);
      return item?.toolType ? [{ ...item, idx, equipped: idx === game.equippedSlot }] : [];
    }));
    if (game.route) game.route.dirty = true;
    updateRoute();
    screens.update();
  }
  function equipTool(idx) {
    game.state.player.equippedSlot = Number.isInteger(idx) ? idx : -1;
    refresh();
    game.scheduleSave();
  }
  function tickMinute(date) {
    const days = runClock(game.state, date);
    if (days) halfHourBucket = hourBucket = undefined;
    minute = Math.floor(date.getTime() / 60000);
    populate(date);
    screens.updateClock();
    applySettings();
    refresh();
    save();
    return days;
  }
  function loadState(state) {
    game.route = null;
    game.state = prepareState(state);
    residents = createResidents();
    game.actors = [];
    game.view = null;
    halfHourBucket = hourBucket = undefined;
    game.fishing = null;
    game.bugs = [];
    game.shadows = [];
    tickMinute(now());
    controls.setVisible(true);
    game.arrive();
  }
  function startNew({ name, look }) {
    loadState(newIsland({ seed: crypto.getRandomValues(new Uint32Array(1))[0], name, look, now: now() }));
  }
  function resetGame() {
    screens.openScreen('newgame', { allowCancel: Boolean(game.state) });
  }
  function blocked() {
    return !game.state || game.busy || screens.name || ui.isBlocking() || controls.isToolRingOpen() || document.hidden;
  }
  controls.on('menu', () => {
    if (blocked()) return;
    if (game.fishing) return ui.toast('낚시 중이에요. B로 찌를 거둔 뒤 메뉴를 열어 주세요.');
    screens.openScreen('menu');
  });
  controls.on('tool', () => {
    if (game.fishing || screens.name || ui.isBlocking() || game.busy) queueMicrotask(controls.closeToolRing);
  });
  controls.on('toolSelect', tool => { if (!blocked() && !game.fishing) equipTool(tool?.idx ?? -1); });
  async function act(target) {
    if (blocked()) return;
    game.busy = true;
    try { await performAction(game, target); }
    finally { game.busy = false; }
  }
  controls.on('a', () => act());
  controls.on('b', () => {
    if (controls.isToolRingOpen()) controls.closeToolRing();
    else if (!blocked() && game.fishing) game.fishing = null;
    else if (screens.name && screens.name !== 'newgame' && !ui.isBlocking()) screens.close();
  });
  window.addEventListener('keydown', event => {
    if (screens.name === 'decorate' && !ui.isBlocking() && !event.repeat &&
        (event.code === 'Escape' || event.code === 'KeyX')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      screens.close();
      return;
    }
    if (event.code === 'Tab' && (screens.name || ui.isBlocking() || game.busy || game.fishing))
      event.stopImmediatePropagation();
  }, true);
  let tap;
  controls.on('reset', () => { tap = null; });
  document.addEventListener('pointercancel', event => {
    if (tap?.id === event.pointerId) tap = null;
  }, true);
  document.addEventListener('pointermove', event => {
    if (tap?.id === event.pointerId && Math.hypot(event.clientX - tap.x,event.clientY - tap.y) > 8) tap = null;
  }, true);
  document.addEventListener('pointerdown', event => {
    if (blocked() || tap || event.button !== 0) return;
    if (event.target === canvas || event.target.classList?.contains('mg-stick-zone'))
      tap = { id:event.pointerId, x:event.clientX, y:event.clientY };
  },true);
  document.addEventListener('pointerup', event => {
    if (tap?.id !== event.pointerId) return;
    const travel = Math.hypot(event.clientX - tap.x,event.clientY - tap.y);
    tap = null;
    if (travel > 8) return;
    if (blocked() || !game.view) return;
    const rect = canvas.getBoundingClientRect();
    const point = renderer.screenToTile(event.clientX - rect.left, event.clientY - rect.top, game.view);
    const x = Math.floor(point.x), y = Math.floor(point.y), p = game.state.player;
    const dx = x-Math.floor(p.x), dy = y-Math.floor(p.y);
    if (Math.abs(dx)+Math.abs(dy) > 1) return;
    if (dx || dy) p.facing = dx ? (dx>0?'right':'left') : (dy>0?'down':'up');
    const target = targetFor(game);
    if (target && Math.round(target.x) === x && Math.round(target.y) === y) act(target);
  },true);
  let lastHint, stepDistance = 0;
  function frame(time) {
    const elapsed = previous == null ? 0 : (time - previous) / 1000;
    const dt = Math.min(0.08, elapsed);
    previous = time;
    const s = game.state;
    if (s) {
      const date = now();
      if (Math.floor(date.getTime() / 60000) !== minute) tickMinute(date);
      // 패널 아래의 풍경은 느리게 갱신한다. 실제 입력과 시계는 그대로 처리한다.
      if (ui.hasPanel()) {
        if (time - lastPanelDraw < 200 && game.view) {
          frameId = requestAnimationFrame(frame);
          return;
        }
        lastPanelDraw = time;
      } else lastPanelDraw = -Infinity;
      const layout = interior(s);
      const active = !blocked();
      const oldRow = Math.floor(s.player.y);
      const moved = !active || game.fishing ? 0 : movePlayer(s.player, controls.stick, controls.speedClass(), dt,
        (x, y) => canStep(s, layout, x, y));
      walkPhase = moved ? walkPhase + moved * 5 : 0;
      stepDistance += moved;
      if (stepDistance >= 1.2) { audio.sfx('step'); stepDistance = 0; }
      if (active && !layout) {
        updateCast(game, elapsed);
        if (moved && Math.floor(s.player.y) < oldRow && s.player.facing === 'up') {
          const building = s.world.buildings.find(b => b.door.x === Math.floor(s.player.x) && b.door.y === Math.floor(s.player.y));
          if (building) act({action:'door',scene:building.scene});
        }
        moveShadows(s.world, game.shadows, dt, game.fishing?.shadow);
        updateBugs(game, dt, moved ? controls.speedClass() : 'still');
        wildlifeElapsed += dt;
        if (!game.bugs.some(b=>b.bug.id === 'bug_wasp') && (Math.hypot(s.player.x-bugOrigin.x,s.player.y-bugOrigin.y)>10 ||
            (wildlifeElapsed >= 30 && game.bugs.length < 4))) {
          halfHourBucket = undefined;
          populate(date);
        }
      }
      game.actors = residents(s, date, active ? dt : 0);
      if (game.dragPreview && layout) {
        const piece = layout.fixtures.find(f=>f.uid === game.dragPreview.uid);
        if (piece) Object.assign(piece,game.dragPreview);
      }
      if (layout && active && s.player.facing === 'down' && controls.stick.y > 0 &&
          s.player.y >= layout.room.h - 0.3 && Math.floor(s.player.x) === Math.floor(layout.room.w/2))
        act(layout.fixtures[0]);
      const target = targetFor(game, layout);
      const hint = actionHint(game, target);
      if (hint !== lastHint) { controls.setActionHint(hint); lastHint = hint; }
      game.view = buildView(s, date, viewport, { camera: game.view?.camera, dt, walkPhase, tool: game.tool,
        room: layout?.room, decorate: screens.name === 'decorate',
        sprites: [...(layout?.fixtures ?? game.bugs), ...game.actors], highlight: screens.name === 'decorate'
          ? layout?.fixtures.find(f=>f.uid === game.selectedFurniture) : target,
        action: date.getTime() < s.flags.stungUntil ? 'stung' : undefined,
        shadows: game.shadows, bobber: game.fishing?.bobber });
      if (game.route && !layout) {
        updateRoute();
        game.view.path = game.route?.path;
      }
      renderer.draw(game.view, time);
    }
    frameId = requestAnimationFrame(frame);
  }
  function suspend() {
    cancelAnimationFrame(frameId);
    previous = null;
    save();
    audio.setMusic(null);
  }
  function resume() {
    if (document.hidden) return;
    cancelAnimationFrame(frameId);
    previous = null;
    viewport = renderer.resize();
    lastPanelDraw = -Infinity;
    if (game.state) tickMinute(now());
    frameId = requestAnimationFrame(frame);
  }
  window.addEventListener('resize', () => {
    viewport = renderer.resize();
    lastPanelDraw = -Infinity;
  });
  document.addEventListener('visibilitychange', () => document.hidden ? suspend() : resume());
  window.addEventListener('pagehide', suspend);
  window.addEventListener('pageshow', e => { if (e.persisted) resume(); });
  let saved;
  try { saved = store.load(); } catch { ui.toast('저장 데이터를 불러오지 못했어요.'); }
  if (saved) loadState(saved);
  else { refresh(); resetGame(); }
  if (testTime) ui.toast('시험 시각 · 이번 실행은 저장하지 않아요.');
  if (debug) {
    game.debug = debugTools(game, value => {
      if (typeof value !== 'string' || !Number.isFinite(Date.parse(value)))
        throw new RangeError('ISO 형식의 시각을 입력해 주세요.');
      clock = gameClock(value);
      if (!testTime) ui.toast('시험 시각 · 이번 실행은 저장하지 않아요.');
      testTime = true;
      if (game.state) {
        game.resetWildlife();
        tickMinute(now());
      }
    }, () => tickMinute(now()));
  }
  if (!document.hidden) frameId = requestAnimationFrame(frame);
  return game;
}
