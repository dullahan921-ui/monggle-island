import { registerItems } from '../core/items.js';
import { RECIPES } from './recipes.js';
import { VILLAGERS } from './villagers.js';

function furniture(id, name, shape, color, wall = false) {
  return { id, name, category:'furniture', size:[1,1], wall, sell:300, buy:1200,
    tags:['natural'], icon:{shape, color} };
}
const stand = furniture('furn_flower_stand','꽃 진열대','furn_plant','#98af72');
const lamp = furniture('furn_shell_lamp','조개 등','furn_lamp','#e8bbad');
const furnitureRewards = [
  stand, lamp, furniture('furn_wooden_stool','나무 걸상','furn_chair','#be9468'),
  furniture('furn_friendship_lamp','우정의 등','furn_lamp','#ffd878'),
  ...VILLAGERS.map(v => furniture('furn_photo_'+v.id,v.name+'의 사진 액자','furn_frame',v.colors.body,true))
];
const plans = [[stand,{mat_wood:3,flower_rose_white:1}], [lamp,{shell_clam:2,mat_clay:1}]]
  .map(([item,materials]) => ({ id:'recipe_'+item.id, output:item.id, name:item.name+' 제작법', materials }));
const cards = plans.map(({id,name}) => ({id,name,category:'recipe',sell:80,icon:{shape:'recipe',color:'#d3b783'}}));

export function registerRewards() {
  registerItems(furnitureRewards);
  registerItems(cards);
  for (const plan of plans) if (!RECIPES.some(r => r.id === plan.id)) RECIPES.push(plan);
}
