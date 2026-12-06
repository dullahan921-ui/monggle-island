import { DAILY_GOALS, GOALS } from '../data/goals.js';
export function record(state,key,n=1) {
  if (!Number.isSafeInteger(n) || n<=0 || !GOALS.some(g=>g.key===key)) return [];
  const {counters,claimed,daily}=state.goals, before=counters[key]??0, after=before+n;
  counters[key]=after;
  const events=[];
  for (const goal of GOALS.filter(g=>g.key===key)) {
    const target=goal.tiers[claimed[goal.id]??0];
    if (before<target && after>=target) events.push({type:'stamp',goalId:goal.id});
  }
  for (const entry of daily.list) {
    const g=DAILY_GOALS.find(g=>g.id===entry.id);
    if (g?.key!==key || entry.done>=g.target) continue;
    entry.done=Math.min(g.target,entry.done+n);
    if (entry.done===g.target) events.push({type:'stamp',goalId:entry.id});
  }
  return events;
}
