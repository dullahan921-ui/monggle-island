import { gameDayKey } from './clock.js';
import { createInventory } from './inventory.js';
import { generateIsland, RESIDENT_IDS } from './world.js';
import { STARTER_RECIPES } from '../data/recipes.js';
import { advanceDay } from './daily.js';
import { roomsForLevel } from './house-levels.js';

export function createNewGame({seed,name,look={},now}) {
  const day=gameDayKey(now);
  const world=generateIsland(seed);
  const villagers=Object.fromEntries(RESIDENT_IDS.map(id=>{
    const home={...world.buildings.find(b=>b.id==='house_'+id).door};
    return [id,{friendship:0,talkedDay:null,giftDay:null,request:null,home,...home,mood:'calm'}];
  }));
  const state = {
    version:1,seed,createdAt:now.toISOString(),
    player:{name:Array.from(String(name??'').trim()).slice(0,8).join('') || '몽글',
      look:{hair:0,outfit:0,skin:0,...look},scene:'island',x:37,y:32,facing:'down',
      coins:1000,stamps:0,inventory:createInventory(),bagSize:20,recipes:[...STARTER_RECIPES],storage:createInventory(20)},
    house:{level:0,pendingLevel:null,loan:5000,rooms:roomsForLevel(0)},
    world,villagers,museum:{fish:[],bug:[],fossil:[]},dex:{fish:{},bug:{}},
    goals:{counters:{},claimed:{},daily:{day,list:[]}},day:{key:day,weather:'sunny',processedKey:null},
    shop:{day,stock:[]},flags:{tutorial:0},settings:{sound:true,music:true,curve:true,vibrate:true,leftHanded:false},
  };
  advanceDay(state,now);
  return state;
}

// Early saves without an explicit version use the same map and inventory format.
export function migrate(saved) {
  if (!saved || (saved.version!==undefined && saved.version!==0 && saved.version!==1)) throw new Error('지원하지 않는 저장 버전');
  const state=structuredClone(saved);
  if (state.version!==1) {
    state.player.bagSize = state.player.bagSize ?? state.player.inventory.length;
    state.settings={sound:true,music:true,curve:true,vibrate:true,leftHanded:false,...state.settings};
    state.flags = state.flags ?? {tutorial:0};
    state.version=1;
  }
  return state;
}
