import { record } from './progress.js';
import { getItem } from './items.js';
import { success,fail } from './actions.js';
export function recordCatch(s,kind,id,sizeCm) {
  if(!['fish','bug'].includes(kind) || getItem(id)?.category!==kind ||
    (kind==='fish' && (!Number.isFinite(sizeCm) || sizeCm<=0))) return fail('생물 정보를 확인해 주세요.');
  const entry=s.dex[kind][id]=s.dex[kind][id]??{count:0};
  entry.count++;
  if(kind==='fish') entry.maxSize=Math.max(entry.maxSize??0,sizeCm);
  return success(record(s,kind));
}
