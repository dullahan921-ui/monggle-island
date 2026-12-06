import { getItem } from './items.js';
import { addItem,canAdd,removeAt } from './inventory.js';
import { success,fail } from './actions.js';
import { record } from './progress.js';
export { roomsForLevel } from './house-levels.js';

function footprint(id,rot) {
  const [w,h]=getItem(id).size;
  return rot%2 ? [h,w]:[w,h];
}
function fits(room,{id,x,y,rot,uid}) {
  if(!room || getItem(id)?.category!=='furniture' || ![x,y,rot].every(Number.isInteger) || rot<0 || rot>3) return false;
  const [w,h]=footprint(id,rot),wall=getItem(id).wall;
  if(x<0 || y<0 || x+w>room.w || y+h>room.h || (wall && y!==0)) return false;
  return room.items.every(other=>{
    if(other.uid===uid || getItem(other.id).wall!==wall) return true;
    const [ow,oh]=footprint(other.id,other.rot);
    return x+w<=other.x || other.x+ow<=x || y+h<=other.y || other.y+oh<=y;
  });
}
export function placeFurniture(s,roomIndex,slotIndex,x,y,rot=0) {
  const room=s.house.rooms[roomIndex],id=s.player.inventory[slotIndex]?.id;
  const piece={uid:s.world.nextUid,id,x,y,rot};
  if(!fits(room,piece)) return fail('그 자리에 가구를 놓을 수 없어요.');
  removeAt(s.player.inventory,slotIndex);s.world.nextUid++;room.items.push(piece);
  return success(record(s,'place'));
}
function change(room,uid,props) {
  const piece=room?.items.find(p=>p.uid===uid);
  if(!piece || !fits(room,{...piece,...props})) return fail('가구가 방을 벗어나거나 다른 가구와 겹쳐요.');
  Object.assign(piece,props);return success();
}
export function moveFurniture(s,roomIndex,uid,x,y) {
  return change(s.house.rooms[roomIndex],uid,{x,y});
}
export function rotateFurniture(s,roomIndex,uid) {
  const room=s.house.rooms[roomIndex],piece=room?.items.find(p=>p.uid===uid);
  return change(room,uid,{rot:((piece?.rot??0)+1)%4});
}
export function pickUpFurniture(s,roomIndex,uid,destination='inventory') {
  const room=s.house.rooms[roomIndex],i=room?.items.findIndex(p=>p.uid===uid)??-1;
  if(i<0 || !['inventory','storage'].includes(destination)) return fail('가구와 보관 위치를 확인해 주세요.');
  const bag=s.player[destination],id=room.items[i].id;
  if(!canAdd(bag,id)) return {ok:false,events:[{type:'full'}]};
  addItem(bag,id);room.items.splice(i,1);return success([{type:'gain',id,qty:1}]);
}
function cover(s,roomIndex,slotIndex,category) {
  const room=s.house.rooms[roomIndex],bag=s.player.inventory,id=bag[slotIndex]?.id;
  if(!room || getItem(id)?.category!==category || id===room[category]) return fail('교체할 마감재를 골라 주세요.');
  const previous=room[category];
  removeAt(bag,slotIndex);room[category]=id;
  if(previous) addItem(bag,previous);
  return success();
}
export function setWallpaper(s,roomIndex,slotIndex) {return cover(s,roomIndex,slotIndex,'wallpaper');}
export function setFloor(s,roomIndex,slotIndex) {return cover(s,roomIndex,slotIndex,'floor');}
export function houseScore(s) {
  const pieces=s.house.rooms.flatMap(r=>r.items),ids=new Set(pieces.map(p=>p.id)),tags=new Map();
  for(const id of ids) for(const tag of getItem(id).tags) tags.set(tag,(tags.get(tag)??0)+1);
  const bonus=[...tags.values()].reduce((sum,n)=>sum+5*Math.max(0,n-1),0);
  return pieces.length*10+ids.size*5+bonus;
}
