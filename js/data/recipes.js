import { BASE_ITEMS } from './items-base.js';
import { FURNITURE, WALLPAPERS, FLOORS } from './furniture.js';

const plans = [
  ['tool_rod_weak',{ mat_branch:3 }], ['tool_net_weak',{ mat_branch:3, mat_weed:2 }],
  ['tool_shovel_weak',{ mat_branch:4 }], ['tool_axe_weak',{ mat_branch:3, mat_stone:1 }],
  ['tool_can_weak',{ mat_softwood:2, mat_clay:1 }],
  ...FURNITURE.slice(0,22).map((item,i) => [item.id, {
    [['mat_wood','mat_softwood','mat_hardwood'][i%3]]:2+i%4,
    [['mat_branch','mat_stone','mat_clay','mat_iron','shell_scallop','fruit_apple','flower_rose_white'][i%7]]:1,
  }]),
  ['wall_leaf',{ mat_weed:8 }], ['wall_wave',{ shell_clam:3, mat_weed:2 }],
  ['floor_honey',{ mat_hardwood:4 }], ['floor_moss',{ mat_weed:5, mat_clay:2 }],
];
const names = new Map([...BASE_ITEMS,...FURNITURE,...WALLPAPERS,...FLOORS].map(item => [item.id,item.name]));
export const RECIPES = plans.map(([output,materials]) => ({ id:'recipe_'+output, output, materials, name:names.get(output)+' 제작법' }));
export const RECIPE_ITEMS = RECIPES.map(({ id,name }) => ({ id,name, category:'recipe', sell:80, icon:{ shape:'recipe', color:'#d3b783' } }));
export const STARTER_RECIPES = RECIPES.slice(0,3).map(r => r.id);
