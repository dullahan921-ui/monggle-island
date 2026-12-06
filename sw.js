// 몽글섬 서비스 워커 (DESIGN 9, T-013)
// 캐시 이름: monggle-v3. 아직 생성되지 않은 파일이 있어도 설치가 실패하지 않도록 개별 캐시 + 실패 무시.

const CACHE_NAME = 'monggle-v3';

const PRECACHE_URLS = [
  './',
  './index.html',
  './demo.html',
  './manifest.webmanifest',
  './css/style.css',
  './css/screens.css',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon-180.png',
  // render / input / ui / audio (T-013)
  './js/render/renderer.js',
  './js/render/tiles.js',
  './js/render/sprites.js',
  './js/render/effects.js',
  './js/render/icons.js',
  './js/render/demo.js',
  './js/input/controls.js',
  './js/ui/kit.js',
  './js/audio/audio.js',
  // core (Lead + T-011 + T-012)
  './js/core/rng.js',
  './js/core/clock.js',
  './js/core/items.js',
  './js/core/inventory.js',
  './js/core/index.js',
  './js/core/state.js',
  './js/core/world.js',
  './js/core/house-levels.js',
  './js/core/housing.js',
  './js/core/creatures.js',
  './js/core/fishing.js',
  './js/core/bugs.js',
  './js/core/villagers.js',
  './js/core/save.js',
  './js/core/goals.js',
  './js/core/crafting.js',
  './js/core/daily.js',
  './js/core/dex.js',
  './js/core/economy.js',
  './js/core/gather.js',
  './js/core/progress.js',
  './js/core/museum.js',
  './js/core/actions.js',
  // data (T-011 + T-012)
  './js/data/items-base.js',
  './js/data/fish.js',
  './js/data/bugs.js',
  './js/data/fossils.js',
  './js/data/furniture.js',
  './js/data/recipes.js',
  './js/data/goals.js',
  './js/data/villagers.js',
  './js/data/dialogue.js',
  // game & screens (T-014 + T-015)
  './js/compat.js',
  './js/main.js',
  './js/game/game.js',
  './js/ui/screens/common.js',
  './js/data/rewards.js',
  './js/game/actions.js',
  './js/game/bugs-play.js',
  './js/game/decorate.js',
  './js/game/fish-shadows.js',
  './js/game/fishing-play.js',
  './js/game/player.js',
  './js/game/scenes.js',
  './js/game/screens.js',
  './js/game/text.js',
  './js/game/tutorial.js',
  './js/game/view.js',
  './js/game/villagers-play.js',
  './js/ui/screens/bag.js',
  './js/ui/screens/dex.js',
  './js/ui/screens/goals.js',
  './js/ui/screens/map.js',
  './js/ui/screens/settings.js',
  './js/ui/screens/shop.js',
  './js/ui/screens/office.js',
  './js/ui/screens/museum.js',
  './js/ui/screens/craft.js',
  './js/ui/screens/storage.js',
  './js/ui/screens/decorate.js',
  './js/ui/screens/tutorial.js',
  './js/ui/screens/newgame.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(
      PRECACHE_URLS.map(async (url) => {
        try {
          const res = await fetch(url, { cache: 'no-cache' });
          if (res && res.ok) {
            await cache.put(url, res);
          }
        } catch {
          // 아직 없는 파일이나 일시적 실패는 무시하여 설치를 막지 않는다.
        }
      }),
    );
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)),
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.ok) {
        cache.put(req, fresh.clone()).catch(() => {});
      }
      return fresh;
    } catch {
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) return cached;
      if (req.mode === 'navigate') {
        const fallback = await cache.match('./index.html');
        if (fallback) return fallback;
      }
      return new Response('Offline', { status: 503, statusText: 'Offline' });
    }
  })());
});
