import { addItem, useDurability } from './inventory.js';
import { addObject } from './world.js';
import { getItem } from './items.js';
export const success=(events=[])=>({ok:true,events});
export const fail=text=>({ok:false,events:[{type:'msg',text}]});
export function drop(state,id,qty) {
  const x=Math.floor(state.player.x), y=Math.floor(state.player.y);
  addObject(state.world,'item',x,y,{itemId:id,qty});
  return {type:'drop',id,qty,x,y};
}
export function gain(state,id,qty=1) {
  const left=addItem(state.player.inventory,id,qty),events=[];
  if(qty>left) events.push({type:'gain',id,qty:qty-left});
  if(left) events.push({type:'full'},drop(state,id,left));
  return events;
}
export function toolSlot(state,index,...types) {
  const slot=state.player.inventory[index];
  return slot && types.includes(getItem(slot.id)?.toolType) ? slot : null;
}
export function wear(state,index) {
  const result=useDurability(state.player.inventory,index);
  return result.broken ? [{type:'broke',id:result.id}] : [];
}
