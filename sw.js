// 몽글섬 1.1. 배포본을 변경하면 REVISION도 새 값으로 갱신한다.
const REVISION = 'b306100659';
const PREFIX = 'monggle-island:' + self.registration.scope + ':';
const CACHE_NAME = PREFIX + REVISION;
const FILES = [
  "./css/screens.css",
  "./css/style.css",
  "./demo.html",
  "./icons/apple-touch-icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./js/audio/audio.js",
  "./js/compat.js",
  "./js/core/actions.js",
  "./js/core/bugs.js",
  "./js/core/clock.js",
  "./js/core/crafting.js",
  "./js/core/creatures.js",
  "./js/core/daily.js",
  "./js/core/dex.js",
  "./js/core/economy.js",
  "./js/core/fishing.js",
  "./js/core/gather.js",
  "./js/core/goals.js",
  "./js/core/house-levels.js",
  "./js/core/housing.js",
  "./js/core/index.js",
  "./js/core/inventory.js",
  "./js/core/items.js",
  "./js/core/museum.js",
  "./js/core/progress.js",
  "./js/core/rng.js",
  "./js/core/save.js",
  "./js/core/state.js",
  "./js/core/villagers.js",
  "./js/core/world.js",
  "./js/data/bugs.js",
  "./js/data/dialogue.js",
  "./js/data/fish.js",
  "./js/data/fossils.js",
  "./js/data/furniture.js",
  "./js/data/goals.js",
  "./js/data/items-base.js",
  "./js/data/recipes.js",
  "./js/data/rewards.js",
  "./js/data/villagers.js",
  "./js/game/actions.js",
  "./js/game/bugs-play.js",
  "./js/game/decorate.js",
  "./js/game/fish-shadows.js",
  "./js/game/fishing-play.js",
  "./js/game/game.js",
  "./js/game/player.js",
  "./js/game/route.js",
  "./js/game/scenes.js",
  "./js/game/screens.js",
  "./js/game/text.js",
  "./js/game/tutorial.js",
  "./js/game/view.js",
  "./js/game/villagers-play.js",
  "./js/input/controls.js",
  "./js/main.js",
  "./js/render/demo.js",
  "./js/render/effects.js",
  "./js/render/icons.js",
  "./js/render/renderer.js",
  "./js/render/sprites.js",
  "./js/render/tiles.js",
  "./js/ui/backup.js",
  "./js/ui/kit.js",
  "./js/ui/menu.js",
  "./js/ui/screens/bag.js",
  "./js/ui/screens/common.js",
  "./js/ui/screens/craft.js",
  "./js/ui/screens/decorate.js",
  "./js/ui/screens/dex.js",
  "./js/ui/screens/goals.js",
  "./js/ui/screens/map.js",
  "./js/ui/screens/museum.js",
  "./js/ui/screens/newgame.js",
  "./js/ui/screens/office.js",
  "./js/ui/screens/settings.js",
  "./js/ui/screens/shop.js",
  "./js/ui/screens/storage.js",
  "./js/ui/screens/tutorial.js",
  "./manifest.webmanifest"
];
const urls = new Set(FILES.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // 필수 파일이 누락되면 현재 동작하는 버전이 계속 서비스된다.
    await cache.addAll(FILES.map(path => new Request(new URL(path, self.registration.scope), {cache:'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE_NAME)
      .map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  url.search = url.hash = '';
  if (url.href === self.registration.scope) url.pathname += 'index.html';
  if (!urls.has(url.href)) return;
  event.respondWith((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(url.href);
      if (cached) return cached;
    } catch {}
    return fetch(req);
  })());
});
