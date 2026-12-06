import { addDays, daysBetween, gameDayKey, seasonOfMonth } from './clock.js';
import { rngFor, pick, randInt, shuffle } from './rng.js';
import { TILE, addObject, tileAt, objectAt, buildingAt, vacantTiles } from './world.js';
import { SHELLS, SEEDS, FLOWER_BREEDING } from '../data/items-base.js';
import { DAILY_GOALS } from '../data/goals.js';
import { FURNITURE,WALLPAPERS,FLOORS } from '../data/furniture.js';
import { applyUpgrade } from './house-levels.js';

function neighbors(x,y) {
  const cells=[];
  for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++) if(dx || dy) cells.push({x:x+dx,y:y+dy});
  return cells;
}
function grow(world,day,rng) {
  const adults=world.objects.filter(o=>o.type==='flower' && o.stage>=4);
  for (const o of world.objects) {
    if (o.type==='tree' || o.type==='fruitTree' || o.type==='rock') o.hits=0;
    if (o.type==='fruitTree' && o.regrowDay && o.regrowDay<=day) {
      o.fruitCount=3; delete o.regrowDay;
    }
    if (o.type==='flower' && o.stage<4) o.stage++;
    if (o.type==='sapling') {
      const clear=neighbors(o.x,o.y).every(({x,y})=>!objectAt(world,x,y) && !buildingAt(world,x,y));
      if (clear && ++o.stage>=5) {
        o.type=o.fruit ? 'fruitTree':'tree'; o.fruitCount=o.fruit ? 3:0; o.hits=0;
      }
    }
  }
  for (const o of adults.filter(f=>f.watered)) {
    const cells=neighbors(o.x,o.y);
    const partners=adults.filter(f=>f!==o && f.species===o.species && Math.abs(f.x-o.x)<=1 && Math.abs(f.y-o.y)<=1);
    const space=cells.filter(({x,y})=>tileAt(world,x,y)===TILE.GRASS && !objectAt(world,x,y) && !buildingAt(world,x,y));
    if (partners.length && space.length && rng()<0.2) {
      const mate=pick(rng,partners), key=[o.color,mate.color].sort().join('+');
      const color=FLOWER_BREEDING[o.species][key]??pick(rng,[o.color,mate.color]);
      const {x,y}=pick(rng,space);
      addObject(world,'flower',x,y,{species:o.species,color,watered:false,stage:0});
    }
  }
  for(const o of world.objects) if(o.type==='flower') o.watered=false;
}
function refreshWorld(state,day,rng,first) {
  const w=state.world;
  w.objects=w.objects.filter(o=>!['shell','digSpot','bottle'].includes(o.type));
  if (!first) grow(w,day,rng);
  const rocks=w.objects.filter(o=>o.type==='rock'), money=pick(rng,rocks);
  for(const o of rocks) o.money=o===money;
  const beach=shuffle(rng,vacantTiles(w,TILE.SAND)), grass=shuffle(rng,vacantTiles(w,TILE.GRASS));
  function spawn(plots,type,props={}) {
    const cell=plots.pop();
    if(cell) addObject(w,type,cell.x,cell.y,props);
  }
  spawn(beach,'bottle');
  const shellCount=randInt(rng,6,10);
  for(let i=0;i<shellCount;i++) spawn(beach,'shell',{itemId:pick(rng,SHELLS).id});
  for(let i=0;i<5;i++) spawn(grass,'digSpot',{kind:i===4 ? 'glow':'fossil'});
  const weeds=first ? 0 : randInt(rng,1,4);
  for(let i=0;i<weeds;i++) spawn(grass,'weed');
}
function stock(rng) {
  const fixed=['net','rod','axe','axe_strong','shovel','can'].map(t=>'tool_'+t)
    .concat('sapling',SEEDS.map(s=>s.id),WALLPAPERS[0].id,FLOORS[0].id);
  const rotating=[...shuffle(rng,FURNITURE.filter(item=>item.buy)).slice(0,4),pick(rng,WALLPAPERS.slice(1)),pick(rng,FLOORS.slice(1))];
  return [...fixed.map(id=>({id,sold:false,limited:false})),...rotating.map(({id})=>({id,sold:false,limited:true}))];
}
function processDay(state,day,first) {
  const rng=rngFor(state.seed,day,'weather'), roll=rng();
  const winter=seasonOfMonth(Number(day.slice(5,7)))==='winter';
  const weather=roll<0.5 ? 'sunny' : roll<0.75 ? 'cloudy' : winter ? 'snow' : 'rain';
  refreshWorld(state,day,rngFor(state.seed,day,'objects'),first);
  applyUpgrade(state);
  for(const v of Object.values(state.villagers)) {v.talkedDay=null;v.giftDay=null;v.request=null;}
  state.shop={day,stock:stock(rngFor(state.seed,day,'shop'))};
  const list=shuffle(rngFor(state.seed,day,'goals'),DAILY_GOALS).slice(0,5).map(({id})=>({id,done:0,claimed:false}));
  state.goals.daily={day,list};
  state.day={key:day,weather,processedKey:day};
}
export function advanceDay(state,now) {
  const today=gameDayKey(now), previous=state.day.processedKey;
  const count=previous ? Math.min(30,daysBetween(previous,today)) : 1;
  for(let offset=count-1;offset>=0;offset--) processDay(state,addDays(today,-offset),!previous);
  return Math.max(0,count);
}
