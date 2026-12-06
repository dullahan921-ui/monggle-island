const steps = [
  ['arrive','몽글섬에 도착했어요.'],
  ['greet','광장의 수달 물결을 바라보고 A로 인사해요.'],
  ['tent','광장 왼쪽 위 텐트 입구로 가요.'],
  ['shake','밖에서 나무를 바라보고 맨손으로 A를 눌러 흔들어요.'],
  ['craftRod','나뭇가지 3개로 텐트 왼쪽 작업대에서 낚싯대를 만들어요.'],
  ['catchFish','도구 고리에서 낚싯대를 들고 물가의 그림자에 던져요. 덥석 할 때 A!'],
];
export function tutorialHint(state) {
  return steps[state.flags.tutorial ?? 0]?.[1] ?? '';
}
export function advanceTutorial(state, action) {
  const step = state.flags.tutorial ?? 0;
  if (steps[step]?.[0] !== action) return [];
  if (step + 1 === steps.length) return finishTutorial(state);
  state.flags.tutorial = step + 1;
  return [];
}
export function finishTutorial(state) {
  if (state.flags.tutorial >= steps.length) return [];
  state.flags.tutorial = steps.length;
  state.player.stamps += 100;
  return [{type:'msg',text:'섬 생활 첫걸음을 마쳤어요!'}, {type:'stamp',delta:100}];
}
