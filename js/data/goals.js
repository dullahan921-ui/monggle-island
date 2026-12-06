const tracks = [
  ['fish','물고기 낚기'], ['bug','곤충 잡기'], ['shake','나무 흔들기'], ['weed','잡초 뽑기'],
  ['donate','박물관에 기부하기'], ['place','가구 놓기'], ['talk','주민과 이야기하기'], ['craft','물건 만들기'],
  ['shell','조개 줍기'], ['water','물 주기'], ['plant','씨앗과 묘목 심기'], ['chop','목재 모으기'],
  ['rock','바위 두드리기'], ['dig','땅 파기'], ['sell','물건 팔기'], ['buy','상점에서 사기'],
  ['fruit','과일 모으기'], ['appraise','화석 감정하기'], ['learn','레시피 배우기'], ['flower','꽃 따기'],
];
export const GOALS = tracks.flatMap(([key,name]) => [
  { id:'goal_'+key,key,name,tiers:[1,10,50],rewards:[50,100,250] },
  { id:'goal_'+key+'_master',key,name:name+' 달인',tiers:[100,200,500],rewards:[300,500,800] },
]);
// 서로 다른 여덟 주민과 대화하는 목표는 누적 대화 횟수와 따로 센다.
GOALS[GOALS.findIndex(g => g.id === 'goal_talk_master')] = {
  id:'goal_neighbors',key:'neighbors',name:'모든 이웃에게 인사하기',tiers:[2,4,8],rewards:[50,100,300],
};
export const DAILY_GOALS = tracks.slice(0,15).map(([key,name],i) => ({
  id:'daily_'+key,key,name,target:[2,2,3,5,1,1,2,1,2,3,1,2,2,2,2][i],reward:100,
}));
