import { RECIPES } from '../data/recipes.js';
import { removeItem,removeAt,addItem } from './inventory.js';
import { record } from './progress.js';
import { success,fail } from './actions.js';

function preparedBag(s,id) {
  const recipe=RECIPES.find(r=>r.id===id);
  if(!recipe || !s.player.recipes.includes(id)) return null;
  const bag=s.player.inventory.map(slot=>slot && {...slot});
  for(const [material,qty] of Object.entries(recipe.materials)) if(!removeItem(bag,material,qty)) return null;
  return addItem(bag,recipe.output)===0 ? bag:null;
}
export function canCraft(s,id) {return preparedBag(s,id)!==null;}
export function craft(s,id) {
  const bag=preparedBag(s,id);
  if(!bag) return fail('제작법, 재료와 가방 공간을 확인해 주세요.');
  s.player.inventory.splice(0,bag.length,...bag);
  return success([{type:'gain',id:RECIPES.find(r=>r.id===id).output,qty:1},...record(s,'craft')]);
}
// A slot consumes its recipe card. An ID grants a recipe directly (bottle, gift or exchange).
export function learnRecipe(s,idOrIndex) {
  const card=Number.isInteger(idOrIndex), id=card ? s.player.inventory[idOrIndex]?.id:idOrIndex;
  if(!RECIPES.some(r=>r.id===id) || s.player.recipes.includes(id)) return fail('새로 배울 수 있는 제작법이 없어요.');
  if(card) removeAt(s.player.inventory,idOrIndex);
  s.player.recipes.push(id);
  return success(record(s,'learn'));
}
