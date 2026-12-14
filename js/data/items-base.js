const icon = (shape, color) => ({ shape, color });

const materials = [
  ['wood','목재','wood','#af8056'], ['softwood','부드러운 목재','log','#d4ac7e'],
  ['hardwood','단단한 목재','log','#805943'], ['stone','돌','stone','#9298a0'],
  ['clay','점토','clay','#c78764'], ['iron','철광석','ore','#657589'],
  ['branch','나뭇가지','branch','#946841'], ['weed','잡초','weed','#77a357'],
].map(([id,name,shape,color]) => ({ id:'mat_'+id, name, category:'material', sell: id === 'weed' ? 10 : 60, icon:icon(shape,color) }));

export const FRUITS = [
  ['apple','사과','fruit_round','#dc695e'], ['peach','복숭아','fruit_round','#f4ac9c'],
  ['pear','배','fruit_pear','#cdb56e'], ['orange','귤','fruit_citrus','#ef9b46'],
].map(([id,name,shape,color]) => ({ id:'fruit_'+id, name, category:'fruit', sell:100, icon:icon(shape,color) }));

const tools = [
  ['net','그물',10,30], ['rod','낚싯대',10,30], ['shovel','삽',20,40],
  ['axe','도끼',20,40], ['can','물뿌리개',20,40],
].flatMap(([toolType,name,weak,good]) => [
  { id:'tool_'+toolType+'_weak', name:'잔가지 '+name, durability:weak, sell:80 },
  { id:'tool_'+toolType, name:'손잡이 '+name, durability:good, sell:200, buy:800 },
  ...(toolType === 'axe' ? [{ id:'tool_axe_strong', name:'튼튼한 도끼', durability:40, sell:400, buy:1600 }] : []),
].map(item => ({ ...item, shortName:name, toolType, category:'tool', icon:icon('tool_'+toolType,'#927758') })));

const colors = {
  red:['빨간','#dc6367'], white:['하얀','#fff4df'], yellow:['노란','#edbf55'],
  pink:['분홍','#f59bad'], orange:['주황','#f39851'], purple:['보라','#9d83cd'], blue:['파란','#82a5db'],
};
const speciesNames = { tulip:'튤립', rose:'장미', cosmos:'코스모스', lily:'백합', pansy:'팬지', mum:'국화' };
export const FLOWER_SPECIES = Object.keys(speciesNames);
export const FLOWER_BREEDING = Object.fromEntries(FLOWER_SPECIES.map(species => [
  species, { 'red+white':'pink', 'red+yellow':'orange', 'white+white':species === 'pansy' ? 'blue' : 'purple' },
]));
export const FLOWERS = FLOWER_SPECIES.flatMap(species =>
  ['red','white','yellow',...Object.values(FLOWER_BREEDING[species])].map(color => ({
    id:'flower_'+species+'_'+color, species, color, name:colors[color][0]+' '+speciesNames[species],
    category:'flower', sell:40, icon:icon('flower',colors[color][1]),
  })));
export const SEEDS = FLOWER_SPECIES.map(species => ({
  id:'seed_'+species, species, name:speciesNames[species]+' 씨앗', category:'seed', sell:30, buy:120, icon:icon('seed_bag','#bc9972'),
}));
export const SHELLS = [
  ['scallop','가리비','fan'], ['conch','소라','spiral'], ['clam','바지락','round'],
  ['cockle','꼬막','fan'], ['whelk','골뱅이','spiral'], ['abalone','전복','round'],
].map(([id,name,shape],i) => ({ id:'shell_'+id, name, category:'shell', sell:60+i*20, icon:icon('shell_'+shape,'#deb99b') }));

export const BASE_ITEMS = [...materials,...FRUITS,...tools,...FLOWERS,...SEEDS,...SHELLS,
  { id:'sapling', name:'어린 묘목', category:'seed', buy:400, sell:100, icon:icon('sapling','#80ac68') },
  { id:'money_bag', name:'도토리 주머니', category:'misc', sell:100, icon:icon('money_bag','#be8b52') },
  { id:'fossil_unknown', name:'알 수 없는 화석', category:'fossil', sell:100, icon:icon('fossil','#948579') },
];
