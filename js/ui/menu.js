import { el, countUsedSlots } from './screens/common.js';
import { summarizeDailyGoal, sortGoalsForDisplay } from './screens/goals.js';

// 버튼마다 모양과 색을 함께 사용한다. SVG는 고정된 그림만 포함한다.
const artwork = {
  bag: '<path d="M18 13V9a6 6 0 0 1 12 0v4" fill="none"/><rect x="8" y="10" width="32" height="33" rx="10" fill="#ed9759"/><path d="M9 24h30v9a9 9 0 0 1-9 9H18a9 9 0 0 1-9-9Z" fill="#ffce74"/><path d="M20 21h8v8h-8Z" fill="#fff5ce"/><path d="M15 16h6" stroke="white"/>',
  dex: '<path d="M4 9Q13 5 24 11Q34 5 44 9v31q-10-3-20 2-9-5-20-2Z" fill="#65b2a9"/><path d="M7 5q10-1 17 4 7-5 17-4v30q-10-1-17 4-7-5-17-4Z" fill="#fffdf0"/><path d="M24 9v30M12 27h7m-7 4h5m12-17h7m-7 5h7m-7 5h5"/><path d="M12 22Q9 14 20 12q1 11-8 10Z" fill="#81be65"/>',
  goals: '<path d="M16 25 9 43l9-3 4 5 5-16m6-3 6 17-9-3-3 5-4-14" fill="#e98775"/><circle cx="24" cy="19" r="16" fill="#ffc856"/><path d="m24 8 3.4 7 7.6 1.3-5.6 5.3 1.3 7.3-6.7-3.5-6.7 3.5 1.3-7.3-5.6-5.3 7.6-1.3Z" fill="#fff6b5" stroke="#b7772a"/>',
  map: '<path d="m4 14 13-5 14 5 13-5v29l-13 5-14-5-13 5Z" fill="#fff8d9"/><path d="M5 28q6-5 12-3l14 5q6 1 12-6v13l-12 5-14-5-12 5Z" fill="#91cf87" stroke="none"/><path d="M17 10v27m14-22v27" stroke="#b09972"/><path d="M36 13c0 7-10 17-10 17S16 20 16 13a10 10 0 0 1 20 0Z" fill="#f08472"/><circle cx="26" cy="13" r="4" fill="white"/>',
  tutorial: '<path d="M24 4c12 0 20 7 20 17S35 39 23 39h-5L8 45l2-11C-3 23 4 4 24 4Z" fill="#86c8ea"/><path d="M18 17c0-8 13-8 13 0 0 5-7 4-7 9m0 5v.3" stroke="#fff" stroke-width="4.5" fill="none"/>',
  settings: '<rect x="4" y="7" width="40" height="35" rx="9" fill="#c6b2e3"/><path d="M11 18h26m-26 13h26"/><circle cx="19" cy="18" r="5" fill="#fffceb"/><circle cx="30" cy="31" r="5" fill="#fffceb"/>',
  decorate: '<path d="M9 23v19h30V23" fill="#fff0c2"/><path d="M3 22 24 4l21 18-5 5L24 13 8 27Z" fill="#f99574"/><path d="M19 42V28h10v14" fill="#92cba4"/>',
};
export function fillMenu(body, game, choices, select) {
  const {player, goals, dex} = game.state;
  const daily = goals.daily.list.map(e => summarizeDailyGoal(e)).filter(Boolean);
  const ready = daily.filter(g=>g.claimable).length +
    sortGoalsForDisplay(undefined, goals.counters, goals.claimed).filter(g=>g.claimable).length;
  const details = {
    bag: countUsedSlots(player.inventory)+' / '+player.bagSize+'칸',
    dex: '발견한 생물 '+(Object.keys(dex.fish).length+Object.keys(dex.bug).length)+'종',
    goals: ready ? '받을 보상 '+ready+'개' : '오늘 '+daily.filter(g=>g.claimed).length+' / '+daily.length+'개 완료',
    map: game.route?.label || '위치와 길 찾기',
    tutorial: '섬 생활 안내',
    settings: '소리와 백업',
    decorate: '가구와 벽지',
  };
  body.parentElement.classList.add('mg-home-menu');
  const grid = el('div','mg-menu-grid');
  for (const [key, label] of Object.entries(choices)) {
    const btn = el('button','mg-menu-tile');
    btn.type = 'button';
    btn.dataset.screen = key;
    const art = el('span','mg-menu-art');
    art.setAttribute('aria-hidden','true');
    art.innerHTML = '<svg viewBox="0 0 48 48" fill="none" stroke="#624b39" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">'+artwork[key]+'</svg>';
    const text = el('span','mg-menu-tile-text');
    text.append(el('strong','',label),el('small','',details[key]));
    btn.append(art,text);
    if (key === 'goals' && ready) btn.classList.add('has-reward');
    btn.addEventListener('click', () => select(key));
    grid.append(btn);
  }
  body.append(grid);
}
