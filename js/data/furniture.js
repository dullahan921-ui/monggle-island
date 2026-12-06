const sets = [
  ['birch','자작나무','natural','#c8ac82'], ['tide','물결','ocean','#79afb4'],
  ['dawn','새벽빛','pastel','#c3a3bd'], ['ember','노을','warm','#bc8167'],
];
const forms = [
  ['chair','의자',1,1], ['table','식탁',2,1], ['bed','침대',2,2], ['lamp','등잔',1,1],
  ['shelf','책장',2,1], ['sofa','소파',2,1], ['plant','화분',1,1], ['rug','깔개',2,2],
  ['frame','액자',1,1,true], ['clock','벽시계',1,1,true], ['box','상자',1,1],
  ['tv','텔레비전',2,1], ['desk','책상',2,1], ['bench','긴 의자',2,1], ['stove','난로',1,1],
];
export const FURNITURE = sets.flatMap(([set,title,tag,color],s) => forms.map(([form,label,w,h,wall=false],i) => {
  const sell = 150+s*50+i*25;
  return { id:'furn_'+set+'_'+form, name:title+' '+label, category:'furniture', size:[w,h], wall,
    tags:[tag], sell, buy:sell*4, icon:{ shape:'furn_'+form, color } };
}));
const patterns = [
  ['linen','아마포','#e3d2b9'], ['sand','모래알','#dfbc89'], ['leaf','새잎','#a5bd8c'],
  ['wave','잔물결','#a0cdd7'], ['cloud','구름','#d7dfea'], ['rose','들장미','#e7b3bd'],
  ['stone','조약돌','#adb5b0'], ['night','밤하늘','#777d9d'], ['honey','벌집','#dec174'],
  ['moss','이끼','#98ae83'], ['snow','눈송이','#dae5e7'], ['chestnut','밤나무','#b3947c'],
];
function coverings(prefix,category,label) {
  return patterns.map(([id,name,color],i) => ({ id:prefix+'_'+id, name:name+' '+label, category,
    sell:100+i*10, buy:400+i*40, icon:{ shape:category, color } }));
}
export const WALLPAPERS = coverings('wall','wallpaper','벽지');
export const FLOORS = coverings('floor','floor','바닥');
export const STAMP_FURNITURE = {
  id:'furn_star_clock',name:'별자리 벽시계',category:'furniture',size:[1,1],wall:true,
  tags:['pastel'],sell:400,icon:{shape:'furn_clock',color:'#b8a6da'},
};
FURNITURE.push(STAMP_FURNITURE);
