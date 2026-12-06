export * as rng from './rng.js';
export * as clock from './clock.js';
export * as items from './items.js';
export * as inventory from './inventory.js';
export * as world from './world.js';
export * as state from './state.js';
export * as daily from './daily.js';
export * as gather from './gather.js';
export * as economy from './economy.js';
export * as goals from './goals.js';
export * as crafting from './crafting.js';
export * as museum from './museum.js';
export * as dex from './dex.js';
export * as housing from './housing.js';
export * as save from './save.js';

import { registerItems } from './items.js';
import { BASE_ITEMS } from '../data/items-base.js';
import { FURNITURE,WALLPAPERS,FLOORS } from '../data/furniture.js';
import { FOSSILS } from '../data/fossils.js';
import { RECIPE_ITEMS } from '../data/recipes.js';

export function registerAllBaseItems() {
  for(const list of [BASE_ITEMS,FURNITURE,WALLPAPERS,FLOORS,FOSSILS,RECIPE_ITEMS]) registerItems(list);
}
