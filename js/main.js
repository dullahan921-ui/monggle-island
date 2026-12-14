import { registerAllBaseItems, items } from './core/index.js';
import { FISH } from './data/fish.js';
import { BUGS } from './data/bugs.js';
import { registerRewards } from './data/rewards.js';
import './audio/audio.js';
import { createGame, gameClock } from './game/game.js';

export { gameClock };

export function registerGameItems() {
  registerAllBaseItems();
  items.registerItems(FISH);
  items.registerItems(BUGS);
  registerRewards();
}

async function registerOffline() {
  try {
    const registration = await navigator.serviceWorker?.register('./sw.js', {updateViaCache:'none'});
    window.addEventListener('pageshow', event => {
      if (event.persisted) registration?.update().catch(() => {});
    });
  } catch (error) {
    console.info('오프라인 저장을 준비하지 못했어요.', error);
  }
}

const fixedDocuments = new WeakSet();

export function installViewportFix(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || typeof doc.addEventListener !== 'function' || fixedDocuments.has(doc)) return;
  fixedDocuments.add(doc);
  if (typeof window === 'undefined') return;
  const test = doc.createElement('div');
  test.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';
  test.append(doc.createElement('span'),doc.createElement('span'));
  doc.body.appendChild(test);
  doc.documentElement.classList.toggle('no-flex-gap',test.scrollHeight !== 1);
  test.remove();
  // iOS의 키보드가 닫히거나 주소 막대가 이동할 때 시각 영역을 다시 맞춘다.
  const vp = window.visualViewport;
  let frame;
  function syncViewport() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const style = doc.documentElement.style;
      if (vp && Math.abs(vp.scale - 1) < 0.01 && vp.height > 0) {
        style.setProperty('--visible-height', Math.round(vp.height) + 'px');
        style.setProperty('--visible-top', Math.round(vp.offsetTop) + 'px');
      } else {
        style.removeProperty('--visible-height');
        style.removeProperty('--visible-top');
      }
    });
  }
  vp?.addEventListener('resize', syncViewport);
  vp?.addEventListener('scroll', syncViewport);
  window.addEventListener('pageshow', syncViewport);
  window.addEventListener('resize', syncViewport);
  syncViewport();
  doc.addEventListener('focusout', (event) => {
    const tag = event?.target?.tagName?.toUpperCase?.();
    if (tag === 'INPUT' || tag === 'TEXTAREA') {
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        setTimeout(() => {
          if (doc.activeElement?.matches('input, textarea, [contenteditable=true]')) return;
          window.scrollTo(0, 0);
          syncViewport();
        }, 80);
      }
    }
  });
}

export function start() {
  installViewportFix();
  registerGameItems();
  const params = new URLSearchParams(location.search);
  let storage;
  try { storage = window.localStorage; } catch {}
  // 저장소 접근이 막힌 경우에도 플레이와 파일 내보내기는 유지한다.
  if (!storage) storage = {load: () => null, save() { throw new Error('저장 공간이 잠겨 있어요.'); }};
  const game = createGame({ canvas: document.querySelector('#game'), root: document.querySelector('#ui'),
    storage, now: gameClock(params.get('now')), testTime: params.has('now'),
    debug: params.get('debug') === '1' });
  if (game.debug) window.monggle = game.debug;
  registerOffline();
  return game;
}

if (typeof document !== 'undefined') start();
