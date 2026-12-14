import { addDays } from './clock.js';
import { pick,randInt,rngFor } from './rng.js';
import { addObject,objectAt,tileAt,buildingAt,TILE } from './world.js';
import { getItem } from './items.js';
import { removeAt } from './inventory.js';
import { RECIPES } from '../data/recipes.js';
import { learnRecipe } from './crafting.js';
import { record } from './progress.js';
import { success,fail,gain,drop,toolSlot,wear } from './actions.js';

function remove(world,o) {world.objects.splice(world.objects.indexOf(o),1);}
function roll(state,o,action) {return rngFor(state.seed,state.day.key,o.uid,action,o.hits??0);}
export function shakeTree(s,x,y,rng) {
  const o=objectAt(s.world,x,y);
  if (!o || !['tree','fruitTree'].includes(o.type)) return fail('흔들 나무가 없어요.');
  if(o.type==='fruitTree') {
    if(!o.fruitCount) return fail('과일이 자라고 있어요.');
    const event=drop(s,o.fruit,o.fruitCount);
    o.fruitCount=0;o.regrowDay=addDays(s.day.key,3);
    return success([event,...record(s,'shake')]);
  }
  if(o.shakenDay===s.day.key) return fail('오늘은 이미 흔들었어요.');
  o.shakenDay=s.day.key;
  const r=(rng??roll(s,o,'shake'))(),events=record(s,'shake');
  if(r<0.30) events.push(...gain(s,'mat_branch'));
  else if(r<0.35) events.push(...gain(s,'money_bag'));
  else if(r<0.38) events.push({type:'wasp',x,y});
  return success(events);
}
export function chopTree(s,x,y,index,rng) {
  const o=objectAt(s.world,x,y),tool=toolSlot(s,index,'axe');
  if(!tool || !o || !['tree','fruitTree'].includes(o.type)) return fail('도끼와 나무가 필요해요.');
  if(o.hits>=(tool.id==='tool_axe_strong'?7:3)) return fail('오늘 벨 만큼 벴어요.');
  const wood=pick(rng??roll(s,o,'wood'),['mat_wood','mat_softwood','mat_hardwood']);
  o.hits++;
  const events=wear(s,index);
  if(o.hits<=3) events.push(...gain(s,wood),...record(s,'chop'));
  if(o.hits===7) o.type='stump';
  return success(events);
}
export function hitRock(s,x,y,index,rng) {
  const o=objectAt(s.world,x,y);
  if(!toolSlot(s,index,'axe','shovel') || o?.type!=='rock' || o.hits>=6) return fail('이 바위를 두드릴 수 없어요.');
  rng=rng??roll(s,o,'rock');
  const r=rng();o.hits++;
  const events=wear(s,index);
  if(o.money || r>=0.9) {
    const delta=randInt(rng,100,300);s.player.coins+=delta;events.push({type:'coins',delta});
  } else events.push(...gain(s,r<0.5?'mat_stone':r<0.75?'mat_clay':'mat_iron'));
  return success([...events,...record(s,'rock')]);
}
export function pickUp(s,x,y) {
  const o=s.world.objects.find(o=>o.x===x && o.y===y && o.type==='item')??objectAt(s.world,x,y);
  if(!o) return fail('주울 것이 없어요.');
  if(o.type==='bottle') {
    const available=RECIPES.filter(r=>!s.player.recipes.includes(r.id));
    const recipe=pick(roll(s,o,'bottle'),available.length?available:RECIPES);
    remove(s.world,o);
    if(s.player.recipes.includes(recipe.id)) return success(gain(s,recipe.id));
    const learned=learnRecipe(s,recipe.id);
    return success([{type:'msg',text:recipe.name+'을 배웠어요.'},...learned.events]);
  }
  const fixed={weed:'mat_weed',branch:'mat_branch'};
  const id=fixed[o.type]??(['item','shell'].includes(o.type)?o.itemId:null);
  const flower=o.type==='flower' && o.stage>=4;
  if(!id && !flower) return fail('아직 주울 수 없어요.');
  const item=flower?'flower_'+o.species+'_'+o.color:id, qty=o.qty??1;
  if(flower) o.stage=0; else remove(s.world,o);
  const events=gain(s,item,qty);
  const key=flower?'flower':o.type==='item' && getItem(item)?.category==='fruit'?'fruit':o.type;
  const received=events.find(e=>e.type==='gain')?.qty??0;
  events.push(...record(s,key,received));
  return success(events);
}
export function dig(s,x,y,index) {
  if(!toolSlot(s,index,'shovel') || ![TILE.GRASS,TILE.SAND].includes(tileAt(s.world,x,y)) || buildingAt(s.world,x,y))
    return fail('이곳을 팔 수 없어요.');
  const o=objectAt(s.world,x,y);
  if(o && !['digSpot','stump','flower','sapling','tree','fruitTree'].includes(o.type)) return fail('먼저 자리를 비워 주세요.');
  const events=wear(s,index);
  if(o) {
    remove(s.world,o);
    if(o.type==='digSpot' && o.kind==='glow') {s.player.coins+=1000;events.push({type:'coins',delta:1000});}
    else if(o.type==='digSpot') events.push(...gain(s,'fossil_unknown'));
    else if(o.type==='flower') events.push(...gain(s,'flower_'+o.species+'_'+o.color));
    else if(o.type!=='stump') events.push(...gain(s,o.fruit??'sapling'));
  }
  addObject(s.world,'hole',x,y);
  return success([...events,...record(s,'dig')]);
}
export function fillHole(s,x,y,index) {
  const o=objectAt(s.world,x,y);
  if(o?.type!=='hole' || !toolSlot(s,index,'shovel')) return fail('삽으로 구멍을 메울 수 있어요.');
  remove(s.world,o);return success(wear(s,index));
}
export function plant(s,x,y,index) {
  const o=objectAt(s.world,x,y),slot=s.player.inventory[index],item=getItem(slot?.id);
  if(tileAt(s.world,x,y)!==TILE.GRASS || buildingAt(s.world,x,y) || (o && o.type!=='hole') ||
    !['fruit','seed','flower'].includes(item?.category)) return fail('여기에 심을 수 없어요.');
  if(o) remove(s.world,o);
  removeAt(s.player.inventory,index);
  if(item.species) addObject(s.world,'flower',x,y,{species:item.species,color:item.color??pick(roll(s,{uid:s.world.nextUid},'color'),['red','white','yellow']),stage:item.color?4:0,watered:false});
  else addObject(s.world,'sapling',x,y,{fruit:item.category==='fruit'?item.id:null,stage:0});
  return success(record(s,'plant'));
}
export function water(s,x,y,index) {
  const o=objectAt(s.world,x,y);
  if(o?.type!=='flower' || o.watered || !toolSlot(s,index,'can')) return fail('지금 물을 줄 꽃이 없어요.');
  o.watered=true;return success([...wear(s,index),...record(s,'water')]);
}
