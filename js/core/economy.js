import { getItem } from './items.js';
import { canAdd,addItem,removeAt } from './inventory.js';
import { inHourRange,hour } from './clock.js';
import { advanceDay } from './daily.js';
import { UPGRADE_COSTS } from './house-levels.js';
import { record } from './progress.js';
import { success,fail } from './actions.js';

const positive=n=>Number.isSafeInteger(n) && n>0;
export const isShopOpen=now=>inHourRange(hour(now),[8,22]);
export const sellPrice=id=>getItem(id)?.sell??0;
export const shopStock=state=>state.shop.stock;
export function sell(state,slotIndex,qty=1,now) {
  if(now && !isShopOpen(now)) return fail('상회는 아침 8시에 열어요.');
  const p=state.player, slot=p.inventory[slotIndex];
  if(!positive(qty) || !slot || !getItem(slot.id) || slot.qty<qty) return fail('판매할 수량을 확인해 주세요.');
  const delta=sellPrice(slot.id)*qty;
  removeAt(p.inventory,slotIndex,qty);p.coins+=delta;
  return success([{type:'coins',delta},...record(state,'sell',qty)]);
}
export function buy(state,itemId,now) {
  if(!isShopOpen(now)) return fail('상회 영업시간은 8시부터 22시까지예요.');
  advanceDay(state,now);
  const entry=shopStock(state).find(e=>e.id===itemId),item=getItem(itemId),p=state.player;
  if(!entry || entry.sold || !positive(item?.buy)) return fail('살 수 없는 상품이에요.');
  if(p.coins<item.buy) return fail('도토리가 부족해요.');
  if(!canAdd(p.inventory,itemId)) return {ok:false,events:[{type:'full'}]};
  addItem(p.inventory,itemId);p.coins-=item.buy;
  if(entry.limited) entry.sold=true;
  return success([{type:'coins',delta:-item.buy},{type:'gain',id:itemId,qty:1},...record(state,'buy')]);
}
export function payLoan(state,amount) {
  const {player,house}=state;
  if(!positive(amount) || amount>house.loan || amount>player.coins) return fail('갚을 수 있는 금액을 확인해 주세요.');
  player.coins-=amount;house.loan-=amount;
  return success([{type:'coins',delta:-amount}]);
}
export function requestUpgrade({house}) {
  if(house.loan || house.pendingLevel!==null || house.level+1>=UPGRADE_COSTS.length) return fail('지금은 집을 늘릴 수 없어요.');
  house.pendingLevel=house.level+1;
  return success([{type:'msg',text:'다음 날 새 방이 준비돼요.'}]);
}
function transfer(from,to,index,qty) {
  const slot=from[index];
  if(!positive(qty) || !slot || slot.qty<qty) return fail('옮길 수량을 확인해 주세요.');
  if(!canAdd(to,slot.id,qty)) return {ok:false,events:[{type:'full'}]};
  const dest=to.indexOf(null);
  addItem(to,slot.id,qty);
  if(slot.durability!==undefined) to[dest].durability=slot.durability;
  removeAt(from,index,qty);
  return success();
}
export function storeItem({player},index,qty=1) {
  return transfer(player.inventory,player.storage,index,qty);
}
export function takeItem({player},index,qty=1) {
  return transfer(player.storage,player.inventory,index,qty);
}
export const storage={put:storeItem,take:takeItem};
export function useMoneyBag({player},index) {
  if(player.inventory[index]?.id!=='money_bag') return fail('도토리 주머니가 필요해요.');
  removeAt(player.inventory,index);player.coins+=100;
  return success([{type:'coins',delta:100}]);
}
