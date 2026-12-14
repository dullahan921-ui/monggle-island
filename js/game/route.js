import { isWalkable } from '../core/world.js';

// 네 방향으로 이동할 수 있는 칸만 탐색한다. 다른 집 문으로 잘못 들어가지 않게 우회한다.
export function walkingPath(state, building) {
  const {world:w, player:p} = state;
  const here = p.scene === 'island' ? p : w.buildings.find(b => b.scene === p.scene)?.door;
  if (!here || !building) return [];
  const index = (x,y) => y*w.w + x;
  const start = index(Math.floor(here.x), Math.floor(here.y));
  const goal = index(building.door.x, building.door.y);
  const parents = new Int32Array(w.w*w.h).fill(-1);
  const q = [start];
  parents[start] = start;
  for (const b of w.buildings) {
    const door = index(b.door.x,b.door.y);
    if (door !== goal && door !== start) parents[door] = -2;
  }
  for (let i = 0; i < q.length; i++) {
    const cur = q[i], x = cur%w.w, y = Math.floor(cur/w.w);
    if (cur === goal) {
      const result = [];
      for (let n=cur;;n=parents[n]) {
        result.push({x:n%w.w, y:Math.floor(n/w.w)});
        if (n === start) break;
      }
      return result.reverse();
    }
    for (const [nx,ny] of [[x-1,y],[x+1,y],[x,y+1],[x,y-1]]) {
      if (nx<0 || nx>=w.w || ny<0 || ny>=w.h) continue;
      const next = index(nx,ny);
      if (parents[next] !== -1) continue;
      if (!isWalkable(state,nx,ny)) { parents[next] = -2; continue; }
      parents[next] = cur;
      q.push(next);
    }
  }
  return [];
}

export function setupRoute(game) {
  const badge = document.createElement('button');
  badge.type = 'button';
  badge.className = 'mg-hud-pill mg-route';
  badge.hidden = true;
  game.ui.hud.el.append(badge);
  function stop() {
    game.route = null;
    badge.hidden = true;
  }
  badge.addEventListener('click',stop);
  game.stopRoute = stop;
  game.guideTo = (building,label,path) => {
    game.route = {building,label,path};
    update();
  };
  function update() {
    const route = game.route;
    if (!route) { badge.hidden = true; return; }
    const p = game.state.player;
    if (p.scene === route.building.scene) { stop(); return; }
    if (p.scene !== 'island') { badge.hidden = true; return; }
    const atPlayer = tile => tile && tile.x === Math.floor(p.x) && tile.y === Math.floor(p.y);
    if (!route.dirty && !badge.hidden && atPlayer(route.path[0])) return;
    if (!route.dirty && atPlayer(route.path[1])) route.path.shift();
    else if (route.dirty || !atPlayer(route.path[0])) route.path = walkingPath(game.state,route.building);
    route.dirty = false;
    if (route.path.length < 2) {
      game.ui.toast(route.path.length ? route.label+' 입구에 도착했어요.' : '길이 막혀 안내를 멈췄어요.');
      stop();
      return;
    }
    badge.hidden = false;
    badge.textContent = route.label+' · '+(route.path.length-1)+'칸  ×';
    badge.setAttribute('aria-label',route.label+'까지 '+(route.path.length-1)+'칸, 길 안내 끄기');
  }
  return update;
}
