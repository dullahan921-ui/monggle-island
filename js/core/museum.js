import { FOSSILS } from '../data/fossils.js';
import { getItem } from './items.js';
import { removeAt } from './inventory.js';
import { rngFor,pick } from './rng.js';
import { record } from './progress.js';
import { success,fail } from './actions.js';
export function isDonated(s,id) {
  return s.museum[getItem(id)?.category]?.includes(id)??false;
}
export function museumCounts(s) {
  return Object.fromEntries(Object.entries(s.museum).map(([key,ids])=>[key,ids.length]));
}
export function appraise(s,index,rng) {
  const slot=s.player.inventory[index];
  if(slot?.id!=='fossil_unknown') return fail('감정할 화석을 골라 주세요.');
  rng=rng??rngFor(s.seed,'appraise',s.goals.counters.appraise??0);
  const missing=FOSSILS.filter(f=>!isDonated(s,f.id));
  const fossil=pick(rng,missing.length && rng()<0.6 ? missing:FOSSILS);
  s.player.inventory[index]={id:fossil.id,qty:1};
  return success([{type:'gain',id:fossil.id,qty:1},...record(s,'appraise')]);
}
export function donate(s,index) {
  const id=s.player.inventory[index]?.id,kind=getItem(id)?.category;
  if(!['fish','bug','fossil'].includes(kind) || id==='fossil_unknown' || isDonated(s,id)) return fail('기부할 수 없는 물건이에요.');
  removeAt(s.player.inventory,index);s.museum[kind].push(id);
  return success(record(s,'donate'));
}
