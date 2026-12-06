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
    await navigator.serviceWorker?.register('./sw.js');
  } catch (error) {
    console.info('오프라인 저장을 준비하지 못했어요.', error);
  }
}

const fixedDocuments = new WeakSet();

export function installViewportFix(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || typeof doc.addEventListener !== 'function' || fixedDocuments.has(doc)) return;
  fixedDocuments.add(doc);
  doc.addEventListener('focusout', (event) => {
    const tag = event?.target?.tagName?.toUpperCase?.();
    if (tag === 'INPUT' || tag === 'TEXTAREA') {
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo(0, 0);
      }
    }
  });
}

export function start() {
  installViewportFix();
  registerGameItems();
  const params = new URLSearchParams(location.search);
  const game = createGame({ canvas: document.querySelector('#game'), root: document.querySelector('#ui'),
    storage: window.localStorage, now: gameClock(params.get('now')), testTime: params.has('now'),
    debug: params.get('debug') === '1' });
  if (game.debug) window.monggle = game.debug;
  registerOffline();
  return game;
}

if (typeof document !== 'undefined') start();
