export const UPGRADE_COSTS = [5000,39800,98000,198000,348000];
export function roomsForLevel(level) {
  const sides=[[4],[6],[8],[8,6],[8,6,8]][level];
  if (!sides) throw new RangeError('집 단계 범위 초과');
  return sides.map(n=>({w:n,h:n,wallpaper:'wall_linen',floor:'floor_linen',items:[]}));
}
export function applyUpgrade(state) {
  const level=state.house.pendingLevel;
  if (level===null) return;
  state.house.rooms=roomsForLevel(level).map((room,i)=>({
    ...room,...state.house.rooms[i],w:room.w,h:room.h,
  }));
  state.house.level=level;
  state.house.pendingLevel=null;
  state.house.loan=UPGRADE_COSTS[level];
  const storage=state.player.storage, size=level===1 ? 60 : 120;
  while (storage.length<size) storage.push(null);
}
