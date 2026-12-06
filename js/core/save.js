import { migrate } from './state.js';
import { getItem,stackLimit } from './items.js';
import { RESIDENT_IDS } from './world.js';
import { roomsForLevel } from './house-levels.js';
import { dayKeyToUTC } from './clock.js';

export const SAVE_KEY='monggle-save-v1';
const dict=v=>v!==null && typeof v==='object' && !Array.isArray(v);
const integer=(n,min=0)=>Number.isSafeInteger(n) && n>=min;
const ids=v=>Array.isArray(v) && v.every(id=>typeof id==='string');
function dayKey(v) {
  return typeof v==='string' && /^\d{4}-\d\d-\d\d$/.test(v) && new Date(dayKeyToUTC(v)).toISOString().slice(0,10)===v;
}
function validBag(slots,length) {
  return Array.isArray(slots) && slots.length===length && slots.every(slot=>{
    if(slot===null) return true;
    const item=getItem(slot?.id);
    return item && integer(slot.qty,1) && slot.qty<=stackLimit(item.id) &&
      (item.durability===undefined || (integer(slot.durability,1) && slot.durability<=item.durability));
  });
}
const point=p=>p && Number.isFinite(p.x) && Number.isFinite(p.y);
function validWorld(w) {
  if(!w || w.w!==72 || w.h!==64 || typeof w.tiles!=='string' || w.tiles.length!==w.w*w.h ||
    /[^0-8]/.test(w.tiles) || !Array.isArray(w.objects) || !Array.isArray(w.buildings) || !integer(w.nextUid,1)) return false;
  const inside=p=>point(p) && integer(p.x) && integer(p.y) && p.x<w.w && p.y<w.h;
  const uids=new Set();
  return w.objects.every(o=>{
    if(!inside(o) || !integer(o.uid,1) || o.uid>=w.nextUid || uids.has(o.uid) || typeof o.type!=='string') return false;
    uids.add(o.uid);
    if(o.type==='flower') return !!getItem('flower_'+o.species+'_'+o.color) && integer(o.stage);
    if(o.type==='item' || o.type==='shell') return !!getItem(o.itemId) && integer(o.qty??1,1);
    return true;
  }) && ['home','office','museum','shop',...RESIDENT_IDS.map(id=>'house_'+id)].every(id=>w.buildings.some(b=>b.id===id)) &&
    w.buildings.every(b=>inside(b) && integer(b.w,1) && integer(b.h,1) && inside(b.door) && typeof b.scene==='string');
}
function validHouse(h) {
  if(!h || !integer(h.level) || h.level>4 || !integer(h.loan) ||
    !(h.pendingLevel===null || (h.pendingLevel===h.level+1 && h.pendingLevel<=4)) || !Array.isArray(h.rooms)) return false;
  const expected=roomsForLevel(h.level);
  return expected.length===h.rooms.length && h.rooms.every((r,i)=>r.w===expected[i].w && r.h===expected[i].h &&
    getItem(r.wallpaper)?.category==='wallpaper' && getItem(r.floor)?.category==='floor' && Array.isArray(r.items) &&
    r.items.every(o=>integer(o.uid,1) && integer(o.x) && o.x<r.w && integer(o.y) && o.y<r.h &&
      integer(o.rot) && o.rot<=3 && getItem(o.id)?.category==='furniture'));
}
function validState(s) {
  const {player:p,goals:g,day,shop}=s;
  return (typeof s.seed==='string' || Number.isFinite(s.seed)) && typeof s.createdAt==='string' && Number.isFinite(Date.parse(s.createdAt)) &&
    p && typeof p.name==='string' && p.name.length>0 && dict(p.look) && typeof p.scene==='string' && point(p) &&
    ['up','down','left','right'].includes(p.facing) && integer(p.coins) && integer(p.stamps) &&
    [20,30,40].includes(p.bagSize) && validBag(p.inventory,p.bagSize) && ids(p.recipes) &&
    validHouse(s.house) && validBag(p.storage,[20,60,120,120,120][s.house.level]) && validWorld(s.world) &&
    dict(s.villagers) && RESIDENT_IDS.every(id=>point(s.villagers[id]) && point(s.villagers[id].home) && integer(s.villagers[id].friendship)) &&
    ['fish','bug','fossil'].every(k=>ids(s.museum?.[k])) && ['fish','bug'].every(k=>dict(s.dex?.[k]) &&
      Object.values(s.dex[k]).every(v=>v && integer(v.count,1) && (k==='bug' || Number.isFinite(v.maxSize)))) &&
    dict(g?.counters) && dict(g.claimed) && [...Object.values(g.counters),...Object.values(g.claimed)].every(n=>integer(n)) &&
    dayKey(g.daily?.day) && Array.isArray(g.daily.list) && g.daily.list.every(e=>e && typeof e.id==='string' && integer(e.done) && typeof e.claimed==='boolean') &&
    dayKey(day?.key) && dayKey(day.processedKey) && ['sunny','cloudy','rain','snow'].includes(day.weather) &&
    dayKey(shop?.day) && Array.isArray(shop.stock) && shop.stock.every(e=>e && getItem(e.id) && typeof e.sold==='boolean') &&
    dict(s.flags) && dict(s.settings);
}
export function serialize(state) {return JSON.stringify(state);}
export function deserialize(text) {
  const state=migrate(JSON.parse(text));
  if(!validState(state)) throw new Error('저장 데이터 형식이 올바르지 않아요.');
  return state;
}
export function exportCode(state) {
  const bytes=new TextEncoder().encode(serialize(state));
  let binary='';
  for(let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(binary);
}
export function importCode(code) {
  const bytes=Uint8Array.from(atob(code.trim()),ch=>ch.charCodeAt(0));
  return deserialize(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
export function createStorage(localStorageLike) {
  return {
    load() {
      const text=localStorageLike.getItem(SAVE_KEY);
      return text===null ? null:deserialize(text);
    },
    save(state) {localStorageLike.setItem(SAVE_KEY,serialize(state));},
  };
}
