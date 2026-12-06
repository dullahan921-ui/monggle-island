import { rngFor, pick, randInt, shuffle } from './rng.js';
import { FRUITS, FLOWER_SPECIES } from '../data/items-base.js';

export const TILE = { SEA:0, SAND:1, GRASS:2, RIVER:3, POND:4, PATH:5, BRIDGE:6, PLAZA:7, ROCKSHORE:8 };
export const RESIDENT_IDS = ['bori','mungchi','nabi','ggwaksun','doto','baduk','eoreum','gureum'];
const walkable = new Set([1,2,5,6,7]);
const obstacles = new Set(['tree','fruitTree','sapling','stump','rock','hole','furniture']);

export function tileAt(world,x,y) {
  if (!Number.isInteger(x) || !Number.isInteger(y) || x<0 || y<0 || x>=world.w || y>=world.h) return null;
  return Number(world.tiles[y*world.w+x]);
}
export function objectAt(world,x,y) {
  return world.objects.find(o => o.x===x && o.y===y);
}
export function buildingAt(world,x,y) {
  return world.buildings.find(b => x>=b.x && x<b.x+b.w && y>=b.y && y<b.y+b.h);
}
export function isWalkable({world},x,y) {
  return walkable.has(tileAt(world,x,y)) && !buildingAt(world,x,y)
    && !world.objects.some(o => o.x===x && o.y===y && obstacles.has(o.type));
}
export function waterPlaceAt(world,x,y) {
  const tile = tileAt(world,x,y);
  if (tile===TILE.RIVER) return y>=world.mouthY-2 ? 'rivermouth' : 'river';
  if (tile===TILE.SEA) return 'sea';
  return tile===TILE.POND ? 'pond' : null;
}
const offsets = { up:[0,-1],down:[0,1],left:[-1,0],right:[1,0] };
export function frontTile(x,y,facing) {
  const [dx,dy] = offsets[facing];
  return { x:Math.floor(x)+dx, y:Math.floor(y)+dy };
}
export function addObject(world,type,x,y,props={}) {
  const object = { ...props, uid:world.nextUid++, type,x,y };
  world.objects.push(object);
  return object;
}
export function vacantTiles(world,tile) {
  const occupied = new Set(world.objects.map(o => o.y*world.w+o.x));
  const cells = [];
  for (let i=0;i<world.tiles.length;i++) {
    if (Number(world.tiles[i])!==tile || occupied.has(i)) continue;
    const x=i%world.w, y=Math.floor(i/world.w);
    if (!buildingAt(world,x,y)) cells.push({x,y});
  }
  return cells;
}
export function generateIsland(seed) {
  const rng=rngFor(seed,'island'), w=72,h=64;
  const edge=randInt(rng,4,6), sand=randInt(rng,2,3);
  const world={w,h,tiles:'',objects:[],buildings:[],nextUid:1,nativeFruit:pick(rng,FRUITS).id,mouthY:h-edge-1};
  const tiles=Array(w*h).fill(TILE.GRASS);
  const put=(x,y,tile)=>{tiles[y*w+x]=tile};
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
    const distance=Math.min(x,w-1-x,y,h-1-y);
    if (distance<edge) put(x,y,TILE.SEA);
    else if (distance<edge+sand || y>=h-edge-sand-2) put(x,y,TILE.SAND);
  }
  for (let x=10;x<=14;x++) put(x,edge,TILE.ROCKSHORE);
  const phase=rng()*Math.PI, riverX=[];
  for (let y=edge+sand+1;y<=world.mouthY;y++) {
    const x=Math.round(18+3*Math.sin(y/7+phase));
    riverX[y]=x;
    for (let dx=0;dx<2+(y%9<5?1:0);dx++) put(x+dx,y,TILE.RIVER);
  }
  // Reserve pond patches away from the paved town and river.
  const ponds=shuffle(rng,[[32,10],[54,10],[54,48]]);
  for (const [cx,cy] of ponds.slice(0,randInt(rng,2,3))) {
    for (let dy=0;dy<3;dy++) for (let dx=0;dx<4;dx++) {
      if ((dy===0 && dx===0) || (dy===2 && dx===3)) continue;
      put(cx+dx,cy+dy,TILE.POND);
    }
  }
  const pave=(x,y)=>put(x,y,tiles[y*w+x]===TILE.RIVER ? TILE.BRIDGE : TILE.PATH);
  for (const row of [25,41]) for (let y=row;y<row+2;y++) {
    for (let x=riverX[y]-5;x<=38;x++) pave(x,y);
  }
  const addBuilding=(id,x,y,bw,bh,scene=id)=>{
    const door={x:x+Math.floor(bw/2),y:y+bh};
    world.buildings.push({id,x,y,w:bw,h:bh,door,scene});
  };
  addBuilding('office',34,23,5,3);
  addBuilding('shop',42,23,4,3);
  addBuilding('museum',49,23,5,3);
  addBuilding('home',28,23,3,3);
  const sites=[[27,16],[37,16],[47,16],[57,16],[27,37],[37,37],[47,37],[57,37]];
  RESIDENT_IDS.forEach((id,i)=>addBuilding('house_'+id,...sites[i],3,3,'villager:'+id));
  // Door rows share an unobstructed north/south street just west of the houses.
  for (const {door} of world.buildings) {
    for (let x=25;x<=door.x;x++) pave(x,door.y);
    for (let y=Math.min(door.y,31);y<=Math.max(door.y,31);y++) pave(25,y);
  }
  for (let x=25;x<42;x++) pave(x,31);
  for (let y=29;y<35;y++) for (let x=34;x<42;x++) put(x,y,TILE.PLAZA);
  world.tiles=tiles.join('');
  const plots=shuffle(rng,vacantTiles(world,TILE.GRASS));
  function populate(type,count,props) {
    for (let i=0;i<count;i++) {
      const {x,y}=plots.pop();
      addObject(world,type,x,y,props());
    }
  }
  populate('fruitTree',20,()=>({fruit:world.nativeFruit,fruitCount:3,hits:0}));
  populate('tree',90,()=>({hits:0}));
  populate('rock',6,()=>({hits:0,money:false}));
  populate('weed',40,()=>({}));
  populate('flower',30,()=>({species:pick(rng,FLOWER_SPECIES),color:pick(rng,['red','white','yellow']),stage:4,watered:false}));
  return world;
}
