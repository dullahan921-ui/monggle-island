import { VILLAGERS, NPCS } from '../data/villagers.js';
import { villagerSchedule, wanderStep, talk, giveGift, completeRequest } from '../core/villagers.js';
import { isWalkable } from '../core/world.js';
import { gain } from '../core/actions.js';
import { record } from '../core/progress.js';

export function createResidents() {
  const walks = new Map();
  return function actors(state, date, dt) {
    const scene = state.player.scene, sprites = [];
    for (const npc of NPCS) {
      const welcome = npc.scene === 'office' && scene === 'island' && state.flags.tutorial <= 1;
      if (welcome || (npc.scene === scene && !(scene === 'museum' && state.player.gallery))) sprites.push({ ...npc, kind:'npc', x:welcome ? 37 : 4,
        y:welcome ? 31 : 1, action:'npc', hint:'talk', emote:welcome ? '!' : null });
    }
    for (const v of VILLAGERS) {
      const schedule = villagerSchedule(v.id,date), resident = state.villagers[v.id];
      const outside = schedule === 'outside';
      if (outside ? scene !== 'island' : scene !== 'villager:'+v.id) continue;
      let walk = walks.get(v.id);
      if (!walk) {
        walk = {x:Math.round(resident.x),y:Math.round(resident.y),wait:1,facing:'down',phase:0};
        walks.set(v.id,walk);
      }
      if (outside && dt > 0) {
        const dx = walk.x-resident.x, dy = walk.y-resident.y, distance = Math.hypot(dx,dy);
        if (distance > 0.01) {
          const amount = Math.min(distance,dt*0.75);
          walk.facing = Math.abs(dx)>Math.abs(dy) ? (dx>0?'right':'left') : (dy>0?'down':'up');
          resident.x += dx/distance*amount; resident.y += dy/distance*amount;
          walk.phase += amount*5;
        } else if ((walk.wait -= dt) <= 0) {
          const next = wanderStep(walk,Math.random,(x,y) =>
            Math.hypot(x-resident.home.x,y-resident.home.y)<6 && isWalkable(state,x,y));
          Object.assign(walk,next,{wait:1+Math.random()*4,phase:0});
        } else walk.phase = 0;
      }
      sprites.push({ kind:'villager', id:v.id, name:v.name, species:v.species, color:v.colors.body,
        x:outside?resident.x:2,y:outside?resident.y:2,facing:walk.facing,walkPhase:outside?walk.phase:0,
        emote:resident.request && !resident.request.completed ? '!' : resident.giftDay === state.day.key ? 'heart' : null,
        sleeping:schedule==='sleep',action:'talk',hint:'talk' });
    }
    return sprites;
  };
}

// Resident rewards are instructions. Other core modules already changed the inventory and wallet.
export function grantRewards(state, events) {
  const applied = [];
  for (const event of events) {
    if (event.type === 'gain') {
      const rewards = gain(state,event.id,event.qty);
      if (state.player.scene !== 'island') {
        const door = state.world.buildings.find(b=>b.scene===state.player.scene)?.door;
        for (const e of rewards) if (door && e.type==='drop') {
          Object.assign(state.world.objects.at(-1),door);
          Object.assign(e,door);
        }
      }
      applied.push(...rewards);
    } else {
      if (event.type === 'coins') state.player.coins += event.delta;
      applied.push(event);
    }
  }
  return applied;
}

function chooseGift(game) {
  return new Promise(resolve => {
    game.ui.openPanel({title:'선물할 물건',onClose:()=>resolve(null),content(body,close) {
      body.append(game.ui.itemGrid(game.state.player.inventory,{showEmpty:false,onTap(slot,idx) {
        resolve(idx);
        close();
      }}));
    }});
  });
}
export async function converse(game, actor) {
  const {state,ui} = game, date = game.now();
  if (actor.kind === 'npc') {
    await ui.showDialog({speaker:actor.name,lines:actor.lines});
    if (actor.id === 'mulgyeol' && state.flags.tutorial === 1) {
      await ui.showDialog({speaker:actor.name,lines:['광장 왼쪽 위가 네 텐트야. 작업대에서 쓸 나뭇가지 세 개를 줄게.']});
      game.applyEvents(grantRewards(state,[{type:'gain',id:'mat_branch',qty:3}]));
      game.tutorialEvent('greet');
    }
    return;
  }
  const id = actor.id, before = state.villagers[id].talkedDay;
  const dialogue = talk(state,id,date,Math.random);
  const events = grantRewards(state,dialogue.effects);
  if (state.villagers[id].talkedDay !== before) {
    events.push(...record(state,'talk'));
    const met = state.flags.metVillagers = state.flags.metVillagers ?? [];
    if (!met.includes(id)) { met.push(id); events.push(...record(state,'neighbors')); }
  }
  game.applyEvents(events);
  const choices = dialogue.choices ? [...dialogue.choices,'선물하기'] : ['선물하기','다음에 봐'];
  if (actor.sleeping) return ui.showDialog({speaker:actor.name,lines:dialogue.lines});
  const answer = await ui.showDialog({speaker:actor.name,lines:dialogue.lines,choices});
  let result;
  if (dialogue.choices && answer === 0) result = completeRequest(state,id,game.now());
  if (choices[answer] === '선물하기') {
    const slot = await chooseGift(game);
    if (slot !== null) result = giveGift(state,id,slot,game.now());
  }
  if (result) game.applyEvents(grantRewards(state,result.events));
  game.save();
}
