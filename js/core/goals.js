import { GOALS,DAILY_GOALS } from '../data/goals.js';
import { RECIPES } from '../data/recipes.js';
import { STAMP_FURNITURE } from '../data/furniture.js';
import { canAdd,addItem } from './inventory.js';
import { success,fail } from './actions.js';
import { learnRecipe } from './crafting.js';
export { record } from './progress.js';

export function claim(s,id) {
  const {daily,claimed,counters}=s.goals;
  const entry=daily.list.find(e=>e.id===id);
  let reward;
  if(entry) {
    const g=DAILY_GOALS.find(g=>g.id===id);
    if(entry.claimed || entry.done<g.target) return fail('하루 목표 보상을 받을 수 없어요.');
    entry.claimed=true;reward=g.reward;
  } else {
    const g=GOALS.find(g=>g.id===id),tier=claimed[id]??0;
    if(!g || tier>=g.tiers.length || (counters[g.key]??0)<g.tiers[tier]) return fail('아직 받을 보상이 없어요.');
    claimed[id]=tier+1;reward=g.rewards[tier];
  }
  s.player.stamps+=reward;
  return success([{type:'stamp',goalId:id,delta:reward}]);
}
export const REWARDS=[
  {id:'loan',name:'이사 비용 갚기',cost:3000}, {id:'bag30',name:'가방 30칸',cost:5000},
  {id:'bag40',name:'가방 40칸',cost:8000}, {id:'recipes',name:'제작법 세 가지',cost:800},
  {id:'furniture',name:STAMP_FURNITURE.name,cost:1200},
];
export function redeem(s,id) {
  const p=s.player,r=REWARDS.find(r=>r.id===id);
  if(!r || p.stamps<r.cost) return fail('별도장이 부족하거나 교환할 수 없어요.');
  const events=[];
  if(id==='loan') {
    if(s.house.level!==0 || s.house.loan<=0) return fail('텐트의 이사 비용만 교환할 수 있어요.');
    s.house.loan=0;
  } else if(id==='bag30' || id==='bag40') {
    const size=id==='bag30'?30:40;
    if(p.bagSize!==size-10) return fail('가방을 순서대로 늘려 주세요.');
    p.inventory.push(...Array(10).fill(null));p.bagSize=size;
  } else if(id==='recipes') {
    const plans=RECIPES.filter(r=>!p.recipes.includes(r.id)).slice(0,3);
    if(!plans.length) return fail('모든 제작법을 배웠어요.');
    for(const plan of plans) events.push(...learnRecipe(s,plan.id).events);
  } else {
    const itemId=STAMP_FURNITURE.id;
    if(!canAdd(p.inventory,itemId)) return {ok:false,events:[{type:'full'}]};
    addItem(p.inventory,itemId);events.push({type:'gain',id:itemId,qty:1});
  }
  p.stamps-=r.cost;return success(events);
}
