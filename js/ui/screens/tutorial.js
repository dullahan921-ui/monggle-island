// 도움말 화면 및 처음 시작 안내창 (T-025)

import {
  el,
  itemIconEl,
  listRow,
  openScreenPanel,
} from './common.js';

export const HELP_TOPICS = Object.freeze([
  {
    id: 'controls',
    title: '조작법',
    summary: '이동, A·B 버튼, 도구 고리, 키보드 조작',
    icon: { shape: 'gift', color: '#7acb75', color2: '#f5c35e' },
    controls: ['stick', 'a', 'b', 'tool', 'menu'],
    steps: [
      '화면 왼쪽을 손가락으로 끌어 이동해요. 살짝 기울이면 살금살금 걸어요.',
      '초록 A 버튼으로 말 걸기, 줍기, 나무 흔들기, 도구 쓰기, 문 열기를 해요. 캐릭터 바로 앞 한 칸을 직접 눌러도 행동해요.',
      '노란 B 버튼을 누른 채 움직이면 빠르게 달려요. 열린 창이나 도구 고리를 닫을 때도 써요.',
      '도구 버튼으로 도구를 고르고, 오른쪽 위 메뉴 버튼으로 가방·도감·별도장·지도·도움말·설정을 열어요.',
      '키보드는 방향키나 WASD로 움직여요(Alt·Ctrl은 살금살금). Z·Space·Enter는 A, X·Shift는 B, Tab은 도구, Esc는 메뉴예요.',
    ],
  },
  {
    id: 'villagers',
    title: '주민과 대화',
    summary: '인사, 선물하기, 오늘의 부탁, 친밀도 보상',
    icon: { shape: 'flower', color: '#f59bad', color2: '#ffe066' },
    icons: [
      { icon: { shape: 'flower', color: '#f59bad', color2: '#ffe066' }, label: '인사·선물' },
      { icon: { shape: 'fruit_round', color: '#dc695e' }, label: '좋아하는 과일' },
      { icon: { shape: 'furn_frame', color: '#b5804e', color2: '#7cc576' }, label: '친밀도 선물' },
    ],
    controls: ['a'],
    steps: [
      '주민 앞에서 A를 누르면 인사하고 이야기를 나눠요. 하루에 한 번 대화하면 친밀도가 올라요.',
      '대화에서 선물하기를 고르면 가방의 물건을 줄 수 있어요(하루 1번). 도구와 잡초는 싫어하고, 좋아하는 선물을 주면 도토리 답례도 받아요.',
      '머리 위에 느낌표가 뜬 주민은 오늘의 부탁이 있어요. 부탁한 물고기·과일·목재를 모아서 다시 말을 걸어 보세요.',
      '주민은 아침 7시부터 밤 9시 전까지 밖을 산책하고, 밤에는 집에 들어가요. 밤 12시부터 새벽 6시까지는 자는 시간이에요.',
    ],
  },
  {
    id: 'gather',
    title: '나무 흔들기·과일·나뭇가지 줍기',
    summary: '맨손으로 나무 흔들기, 바닷가 조개·유리병 줍기',
    icon: { shape: 'fruit_round', color: '#dc695e' },
    icons: [
      { icon: { shape: 'fruit_round', color: '#dc695e' }, label: '과일' },
      { icon: { shape: 'branch', color: '#946841' }, label: '나뭇가지' },
      { icon: { shape: 'shell_fan', color: '#deb99b' }, label: '조개' },
      { icon: { shape: 'bottle', color: '#9cd3e3', color2: '#b88652' }, label: '유리병' },
    ],
    controls: ['a'],
    steps: [
      '맨손(도끼나 삽을 들지 않은 상태)으로 나무 앞에서 A를 누르면 나무를 흔들어요.',
      '과일나무를 흔들면 과일 3개가 떨어져요. 딴 과일은 3일 뒤에 다시 열려요.',
      '일반 나무는 하루에 한 번 흔들 수 있고, 나뭇가지나 도토리 주머니가 나오기도 해요. 가끔 말벌이 나오니 조심하세요!',
      '땅에 떨어진 나뭇가지, 과일, 잡초, 바닷가 조개는 가까이에서 A로 주워요. 해변 유리병을 열면 새 제작법을 배워요.',
    ],
  },
  {
    id: 'tools',
    title: '도구 고리와 도구 들기',
    summary: '도구 꺼내기, 맨손으로 바꾸기, 내구도',
    icon: { shape: 'tool_axe', color: '#927758' },
    icons: [
      { icon: { shape: 'tool_rod', color: '#927758' }, label: '낚싯대' },
      { icon: { shape: 'tool_net', color: '#927758' }, label: '그물' },
      { icon: { shape: 'tool_shovel', color: '#927758' }, label: '삽' },
      { icon: { shape: 'tool_axe', color: '#927758' }, label: '도끼' },
      { icon: { shape: 'tool_can', color: '#927758' }, label: '물뿌리개' },
    ],
    controls: ['tool'],
    steps: [
      '오른쪽 도구 버튼이나 키보드 Tab을 누르면 가방에 있는 도구들이 동그란 도구 고리에 나타나요.',
      '쓰고 싶은 도구를 누르면 손에 들고, 가운데 맨손을 누르면 도구를 집어넣어요.',
      '메뉴의 가방에서 도구를 누른 뒤 들기 버튼을 눌러도 손에 들 수 있어요.',
      '도구를 쓸 때마다 내구도가 줄어들고, 다 닳으면 부서져요. 잔가지 도구는 작업대에서 만들고, 더 튼튼한 도구는 상점에서 살 수 있어요.',
    ],
  },
  {
    id: 'fishing',
    title: '낚시',
    summary: '물고기 그림자에 찌 던지고 덥석할 때 당기기',
    icon: { shape: 'tool_rod', color: '#927758' },
    icons: [
      { icon: { shape: 'tool_rod', color: '#927758' }, label: '낚싯대' },
      { icon: { shape: 'fish', color: '#7ba8c7', color2: '#4e7794' }, label: '물고기' },
      { icon: { shape: 'fish_long', color: '#7eb5a6', color2: '#4a7f72' }, label: '큰 물고기' },
    ],
    controls: ['tool', 'a'],
    steps: [
      '도구 고리에서 낚싯대를 든 뒤, 강이나 바다 물가에서 물 쪽을 바라보고 A를 눌러 찌를 던져요.',
      '물고기 그림자 가까이에 찌가 떨어지면 물고기가 다가와 찌를 톡톡 건드려요.',
      '물고기가 크게 덥석 물 때(소리와 진동이 울릴 때) 재빨리 A를 눌러 낚아 올려요!',
      '너무 일찍 누르거나 늦으면 달아나요. 그림자가 없는 곳에서는 A를 다시 눌러 찌를 거둘 수 있어요.',
    ],
  },
  {
    id: 'bugs',
    title: '곤충 잡기',
    summary: '살금살금 다가가 그물로 잡기, 도감 등록',
    icon: { shape: 'tool_net', color: '#927758' },
    icons: [
      { icon: { shape: 'tool_net', color: '#927758' }, label: '그물' },
      { icon: { shape: 'bug_butterfly', color: '#f5b857', color2: '#e58852' }, label: '나비' },
      { icon: { shape: 'bug_beetle', color: '#6e5645', color2: '#423126' }, label: '딱정벌레' },
      { icon: { shape: 'bug_bee', color: '#f6cf4c', color2: '#4b3b2d' }, label: '말벌' },
    ],
    controls: ['stick', 'a'],
    steps: [
      '도구 고리에서 그물을 들고 나무, 꽃, 풀밭, 해변, 물가 근처의 곤충을 향해 A를 눌러 휘둘러요.',
      '달리거나 성큼성큼 걸어가면 놀란 곤충이 도망갈 수 있어요. 조이스틱을 살짝 기울여(키보드 Alt·Ctrl) 살금살금 다가가세요.',
      '바위를 도끼나 삽으로 두드리면 숨어 있던 곤충이 나오기도 해요. 나무에서 나온 말벌도 그물로 잡을 수 있어요.',
      '새로 잡은 곤충과 물고기는 메뉴의 도감에 자동으로 기록돼요.',
    ],
  },
  {
    id: 'digging',
    title: '땅 파기·화석',
    summary: '삽으로 갈라진 흙·반짝이는 땅 파기, 구멍 메우기',
    icon: { shape: 'tool_shovel', color: '#927758' },
    icons: [
      { icon: { shape: 'tool_shovel', color: '#927758' }, label: '삽' },
      { icon: { shape: 'fossil', color: '#948579' }, label: '알 수 없는 화석' },
      { icon: { shape: 'money_bag', color: '#be8b52' }, label: '도토리' },
    ],
    controls: ['a'],
    steps: [
      '도구 고리에서 삽을 들고 풀밭이나 모래사장에서 A를 누르면 땅을 파 구멍을 만들어요.',
      '갈라진 흙 무늬를 파면 알 수 없는 화석이 나와요. 반짝이는 땅을 파면 도토리 1,000개를 얻어요!',
      '파 둔 구멍은 지나갈 수 없으니 삽을 들고 구멍 앞에서 A를 눌러 다시 메우세요.',
      '그루터기, 꽃, 묘목도 삽으로 파낼 수 있어요. 알 수 없는 화석은 박물관에서 감정을 받아요.',
    ],
  },
  {
    id: 'planting',
    title: '심기',
    summary: '과일·씨앗·묘목·꽃을 가방에서 선택해 앞 칸에 심기',
    icon: { shape: 'seed_bag', color: '#bc9972' },
    icons: [
      { icon: { shape: 'seed_bag', color: '#bc9972' }, label: '꽃 씨앗' },
      { icon: { shape: 'sapling', color: '#80ac68' }, label: '어린 묘목' },
      { icon: { shape: 'fruit_citrus', color: '#ef9b46' }, label: '과일' },
      { icon: { shape: 'tool_can', color: '#927758' }, label: '물뿌리개' },
    ],
    steps: [
      '과일, 꽃 씨앗, 어린 묘목, 꽃은 섬 바깥 풀밭에 심을 수 있어요.',
      '심고 싶은 풀밭 칸(또는 삽으로 판 구멍)을 바라보고 선 뒤, 메뉴에서 가방을 열어요.',
      '가방에서 과일·씨앗·묘목·꽃을 누르고 심기 버튼을 누르면 바로 앞 칸에 심어져요.',
      '묘목과 과일은 주변 8칸이 비어 있어야 자라며 5일 뒤에 나무가 돼요. 꽃은 4일 뒤 피고, 물뿌리개로 물을 주면 이웃 꽃과 교배해 새 색깔이 나오기도 해요.',
    ],
  },
  {
    id: 'bag',
    title: '가방',
    summary: '칸 수 늘리기, 들기·놓기·심기·사용·버리기·정보',
    icon: { shape: 'gift', color: '#f2a5b6', color2: '#f5d25b' },
    icons: [
      { icon: { shape: 'money_bag', color: '#be8b52' }, label: '사용(도토리)' },
      { icon: { shape: 'recipe', color: '#d3b783' }, label: '사용(제작법)' },
      { icon: { shape: 'wallpaper', color: '#f3d8cf', color2: '#e3b4a6' }, label: '벽지·바닥' },
    ],
    controls: ['menu'],
    steps: [
      '메뉴에서 가방을 열면 가진 물건을 모두 볼 수 있어요. 처음에는 20칸이고 마을 사무소에서 별도장으로 30칸, 40칸까지 늘려요.',
      '물건을 누르면 현재 위치와 물건 종류에 맞는 버튼이 나와요.',
      '도구는 들기, 집 안 가구와 벽지·바닥은 놓기나 바꾸기, 섬 바깥 과일·씨앗·꽃은 심기를 쓸 수 있어요.',
      '도토리 주머니와 제작법 카드는 사용으로 바로 쓰고, 섬 바깥에서는 땅에 버리기로 내려놓을 수 있어요. 정보 버튼은 설명과 박물관 기부 여부를 보여 줘요.',
    ],
  },
  {
    id: 'crafting',
    title: '만들기',
    summary: '작업대에서 도구·가구·벽지·바닥 만들기',
    icon: { shape: 'wood', color: '#af8056' },
    icons: [
      { icon: { shape: 'branch', color: '#946841' }, label: '나뭇가지' },
      { icon: { shape: 'wood', color: '#af8056' }, label: '목재' },
      { icon: { shape: 'stone', color: '#9298a0' }, label: '돌' },
      { icon: { shape: 'ore', color: '#657589' }, label: '철광석' },
    ],
    controls: ['a'],
    steps: [
      '내 집(텐트) 안과 마을 사무소 안에 있는 작업대 앞에서 A를 누르면 만들기 화면이 열려요.',
      '배운 제작법 목록이 나오며, 재료가 모두 모인 것은 초록색 제작 가능 표시와 함께 위쪽에 올라와요.',
      '만들기 버튼을 누르면 재료를 써서 새 도구나 가구, 벽지, 바닥을 만들어요(가방에 빈 칸이 필요해요).',
      '새 제작법은 해변 유리병, 마을 사무소의 별도장 교환, 주민 선물 등으로 배울 수 있어요.',
    ],
  },
  {
    id: 'shop',
    title: '상점에서 팔기·사기, 도토리',
    summary: '솔방울상회 영업시간(08~22시), 구매·판매, 도토리 모으기',
    icon: { shape: 'money_bag', color: '#be8b52' },
    icons: [
      { icon: { shape: 'money_bag', color: '#be8b52' }, label: '도토리' },
      { icon: { shape: 'tool_axe', color: '#927758' }, label: '상시 상품' },
      { icon: { shape: 'furn_sofa', color: '#eb8a7a', color2: '#f7c1b5' }, label: '오늘 한정 가구' },
    ],
    controls: ['a'],
    steps: [
      '솔방울상회는 아침 8시부터 밤 10시까지 열려요. 안쪽 카운터 앞에서 A를 눌러 이용해 보세요.',
      '사기 탭에서는 도구, 꽃 씨앗, 어린 묘목과 매일 바뀌는 오늘 한정 가구·벽지·바닥을 도토리로 살 수 있어요.',
      '팔기 탭에서는 가방 속 물건을 여러 개 골라 수량을 정한 뒤 팔기 확인으로 한꺼번에 팔아요.',
      '도토리는 물건 팔기 외에도 바위 두드리기(도끼·삽), 반짝이는 땅 파기, 도토리 주머니 사용, 주민 선물 답례로 얻을 수 있어요.',
    ],
  },
  {
    id: 'museum',
    title: '박물관 기부',
    summary: '화석 감정, 생물·화석 기부, 전시실 구경',
    icon: { shape: 'ammonite', color: '#b8a992', color2: '#756854' },
    icons: [
      { icon: { shape: 'fossil', color: '#948579' }, label: '화석 감정' },
      { icon: { shape: 'fish_flat', color: '#c9a57a', color2: '#8e6b46' }, label: '물고기 전시' },
      { icon: { shape: 'bug_dragonfly', color: '#e36b5b', color2: '#a84437' }, label: '곤충 전시' },
    ],
    controls: ['a'],
    steps: [
      '몽글 박물관 안 카운터 앞에서 A를 누르면 기부와 화석 감정 화면이 열려요.',
      '땅에서 캔 알 수 없는 화석은 먼저 감정 탭에서 느릿에게 감정을 받아 이름을 알아내세요.',
      '기부 탭에서 아직 박물관에 없는 물고기·곤충·화석을 1점씩 기부하거나 한 번에 모두 기부할 수 있어요.',
      '박물관 안쪽 물고기·곤충·화석 전시실에 들어가면 내가 기부한 표본들이 전시된 모습을 구경할 수 있어요.',
    ],
  },
  {
    id: 'house',
    title: '집과 집 꾸미기',
    summary: '가구 배치·회전·벽지·바닥, 보관함, 대출 갚기·집 늘리기',
    icon: { shape: 'furn_bed', color: '#7cc576', color2: '#f7e5b5' },
    icons: [
      { icon: { shape: 'furn_bed', color: '#7cc576', color2: '#f7e5b5' }, label: '가구 꾸미기' },
      { icon: { shape: 'furn_box', color: '#c5925d', color2: '#9c6c3e' }, label: '보관함' },
      { icon: { shape: 'floor', color: '#d9b382', color2: '#b38958' }, label: '벽지·바닥' },
    ],
    controls: ['menu'],
    steps: [
      '집 안에서 메뉴의 집 꾸미기를 누르면 아래에 도구 막대가 떠요. 가구를 눌러 끌어 옮기고 회전, 넣기, 가방에서 놓기, 벽지·바닥을 써 보세요.',
      '집 오른쪽 위 보관함 상자 앞에서 A를 누르면 가방과 보관함 사이에서 물건을 옮겨 둘 수 있어요.',
      '마을 사무소에서는 도토리로 집 대출을 갚거나(텐트는 별도장 3,000개로도 가능), 대출을 다 갚고 집 늘리기를 신청할 수 있어요.',
      '집을 늘리면 다음 날 새벽 5시 이후 더 넓은 집으로 바뀌고, 방 바꾸기 버튼으로 여러 방을 꾸밀 수 있어요. 집 평가는 사무소에서 확인해요.',
    ],
  },
  {
    id: 'goals_map_save',
    title: '별도장 목표, 지도, 저장',
    summary: '하루·누적 목표, 섬 지도 위치 확인, 설정과 저장 코드',
    icon: { shape: 'furn_lamp', color: '#f7dd8b', color2: '#9e7248' },
    icons: [
      { icon: { shape: 'recipe', color: '#d3b783' }, label: '별도장 목표' },
      { icon: { shape: 'sapling', color: '#80ac68' }, label: '섬 지도' },
      { icon: { shape: 'furn_box', color: '#c5925d', color2: '#9c6c3e' }, label: '저장 코드' },
    ],
    controls: ['menu'],
    steps: [
      '메뉴의 별도장에서는 매일 새벽 5시에 새로 바뀌는 하루 목표와 누적 목표를 달성해 받기 버튼으로 별도장을 모아요. 모은 별도장은 마을 사무소에서 교환해요.',
      '지도에서 건물 그림을 누르거나 목록에서 목적지를 골라 길 안내를 켜세요. 바닥의 점을 따라가면 입구에 도착해요. 왼쪽 위 남은 거리 표시를 누르면 안내가 끝나요.',
      '메뉴의 설정·저장에서는 효과음·배경 음악·지형 휘어짐·진동·왼손 모드를 켜고 끌 수 있어요.',
      '진행 내용은 자동으로 저장돼요. 기기를 바꾸기 전에는 설정·저장에서 백업 파일을 저장하거나 저장 코드를 복사해 두세요.',
    ],
  },
]);

export const INTRO_PAGES = Object.freeze([
  {
    id: 'welcome',
    title: '몽글섬에 오신 걸 환영해요!',
    icons: [
      { icon: { shape: 'fruit_round', color: '#dc695e' }, label: '채집' },
      { icon: { shape: 'tool_rod', color: '#927758' }, label: '낚시' },
      { icon: { shape: 'bug_butterfly', color: '#f5b857', color2: '#e58852' }, label: '곤충' },
      { icon: { shape: 'furn_bed', color: '#7cc576', color2: '#f7e5b5' }, label: '집 꾸미기' },
    ],
    lines: [
      '이곳은 나무를 흔들고, 물고기와 곤충을 잡으며 여유롭게 지내는 몽글섬이에요.',
      '모은 물건은 솔방울상회에 팔거나 박물관에 기부하고, 작업대에서 새 도구와 가구도 만들 수 있어요.',
    ],
  },
  {
    id: 'controls',
    title: '움직이고 행동하는 방법',
    controls: ['stick', 'a', 'b', 'tool', 'menu'],
    lines: [
      '왼쪽 조이스틱(키보드 방향키·WASD)으로 움직이고, 초록 A 버튼(Z·Space·Enter)으로 말 걸기·줍기·도구 쓰기를 해요.',
      '노란 B 버튼(X·Shift)으로 달려요. 창의 ×를 누르면 게임으로 돌아와요. 도구 버튼(Tab)으로 도구를 고르고, 메뉴 버튼(Esc)으로 가방·지도 등을 열어요.',
    ],
  },
  {
    id: 'hud_guide',
    title: '화면 위쪽 안내를 따라해 보세요',
    hudPreview: '광장의 수달 물결을 바라보고 A로 인사해요.',
    icons: [
      { icon: { shape: 'branch', color: '#946841' }, label: '나뭇가지' },
      { icon: { shape: 'tool_rod', color: '#927758' }, label: '첫 낚싯대' },
      { icon: { shape: 'fish', color: '#7ba8c7', color2: '#4e7794' }, label: '별도장 100개!' },
    ],
    lines: [
      '처음 시작하면 화면 위쪽에 지금 해 볼 일이 한 줄씩 나타나요.',
      '광장의 수달 물결에게 먼저 인사하고 안내를 끝까지 따라가면 별도장 100개를 받아요!',
    ],
  },
  {
    id: 'help_menu',
    title: '궁금할 땐 메뉴 → 도움말!',
    controls: ['menu'],
    icons: [
      { icon: { shape: 'recipe', color: '#d3b783' }, label: '14가지 도움말' },
    ],
    lines: [
      '낚시, 곤충 잡기, 심기, 집 꾸미기 방법이 헷갈릴 때는 오른쪽 위 메뉴에서 도움말을 열어 언제든 다시 볼 수 있어요.',
      '자, 이제 몽글섬에서의 첫날을 시작해 볼까요?',
    ],
  },
]);

function safeIconEl(icon, size = 34, alt = '') {
  if (typeof document === 'undefined') return null;
  const probe = document.createElement('canvas');
  if (typeof probe?.toDataURL !== 'function') {
    return el('span', 'mgs-help-icon-fallback', '•');
  }
  return itemIconEl(icon, size, alt);
}

function buildControlDiagram(keys = []) {
  const wrap = el('div', 'mgs-help-ctrl-row');
  for (const key of keys) {
    const item = el('div', 'mgs-help-ctrl-item');
    if (key === 'stick') {
      const base = el('div', 'mgs-help-stick');
      base.appendChild(el('div', 'mgs-help-stick-knob'));
      item.append(base, el('span', 'mgs-help-ctrl-cap', '이동'));
    } else if (key === 'a') {
      const btn = el('div', 'mgs-help-btn mgs-help-btn-a');
      btn.append(el('span', 'mgs-help-btn-main', 'A'), el('span', 'mgs-help-btn-sub', '행동'));
      item.append(btn, el('span', 'mgs-help-ctrl-cap', 'Z·Space'));
    } else if (key === 'b') {
      const btn = el('div', 'mgs-help-btn mgs-help-btn-b');
      btn.append(el('span', 'mgs-help-btn-main', 'B'), el('span', 'mgs-help-btn-sub', '달리기'));
      item.append(btn, el('span', 'mgs-help-ctrl-cap', 'X·Shift'));
    } else if (key === 'tool') {
      const btn = el('div', 'mgs-help-btn mgs-help-btn-tool');
      btn.append(el('span', 'mgs-help-btn-main', '○'), el('span', 'mgs-help-btn-sub', '도구'));
      item.append(btn, el('span', 'mgs-help-ctrl-cap', 'Tab'));
    } else if (key === 'menu') {
      const btn = el('div', 'mgs-help-btn mgs-help-btn-menu');
      btn.append(el('span', 'mgs-help-btn-main', '≡'), el('span', 'mgs-help-btn-sub', '메뉴'));
      item.append(btn, el('span', 'mgs-help-ctrl-cap', 'Esc'));
    }
    wrap.appendChild(item);
  }
  return wrap;
}

function buildVisualBox({ controls = [], icons = [], hudPreview = '' } = {}) {
  if (!controls.length && !icons.length && !hudPreview) return null;
  const box = el('div', 'mgs-help-visual');

  if (hudPreview) {
    const pill = el('div', 'mgs-help-hud-preview', hudPreview);
    box.appendChild(pill);
  }

  if (controls.length > 0) {
    box.appendChild(buildControlDiagram(controls));
  }

  if (icons.length > 0) {
    const row = el('div', 'mgs-help-icon-row');
    for (const entry of icons) {
      const chip = el('div', 'mgs-help-icon-chip');
      const iconNode = safeIconEl(entry.icon, 32, entry.label);
      if (iconNode) chip.appendChild(iconNode);
      chip.appendChild(el('span', 'mgs-help-icon-label', entry.label));
      row.appendChild(chip);
    }
    box.appendChild(row);
  }

  return box;
}

export function open(ctx) {
  if (!ctx?.ui?.openPanel) {
    return { close() {}, rerender() {} };
  }

  const isIntro = Boolean(ctx?.extra?.intro);
  if (isIntro && ctx?.state?.flags) {
    ctx.state.flags.introSeen = true;
  }

  let pageIdx = 0;
  let selectedId = ctx?.extra?.topicId || null;
  let shouldResetScroll = false;

  return openScreenPanel(ctx, {
    title: isIntro ? '몽글섬 안내' : '도움말',
    onClose() {
      if (isIntro && ctx?.state?.flags) {
        ctx.state.flags.introSeen = true;
      }
    },
    onRender(body, { rerender, close, setTitle }) {
      if (isIntro) {
        renderIntro(body, { rerender, close });
      } else if (selectedId) {
        const topic = HELP_TOPICS.find((t) => t.id === selectedId);
        if (!topic) {
          selectedId = null;
          renderTopicList(body, { rerender, setTitle });
        } else {
          renderTopicDetail(body, topic, { rerender, setTitle });
        }
      } else {
        renderTopicList(body, { rerender, setTitle });
      }

      if (shouldResetScroll) {
        shouldResetScroll = false;
        const scroller = body.querySelector?.('.mgs-scroll-list');
        if (scroller) {
          queueMicrotask(() => {
            scroller.scrollTop = 0;
          });
        }
      }
    },
  });

  function renderIntro(body, { rerender, close }) {
    const total = INTRO_PAGES.length;
    const page = INTRO_PAGES[Math.max(0, Math.min(total - 1, pageIdx))];
    const isFirst = pageIdx <= 0;
    const isLast = pageIdx >= total - 1;

    const topBar = el('div', 'mgs-top-bar');
    const dots = el('div', 'mgs-help-dots');
    for (let i = 0; i < total; i++) {
      dots.appendChild(el('span', 'mgs-help-dot' + (i === pageIdx ? ' active' : '')));
    }
    topBar.append(
      el('span', 'mgs-badge-val', page.title),
      dots,
    );
    body.appendChild(topBar);

    const scroll = el('div', 'mgs-scroll-list mgs-help-intro-body');
    const visual = buildVisualBox(page);
    if (visual) scroll.appendChild(visual);

    const card = el('div', 'mgs-card mgs-help-intro-card');
    for (const line of page.lines) {
      card.appendChild(el('p', 'mgs-help-paragraph', line));
    }
    scroll.appendChild(card);
    body.appendChild(scroll);

    const foot = el('div', 'mgs-help-nav');
    const prevBtn = el('button', 'mgs-btn', '이전');
    prevBtn.type = 'button';
    prevBtn.disabled = isFirst;
    prevBtn.addEventListener('click', () => {
      if (pageIdx > 0) {
        pageIdx--;
        shouldResetScroll = true;
        rerender();
      }
    });

    const countEl = el('span', 'mgs-sub-count', `${pageIdx + 1} / ${total}`);

    const nextBtn = el('button', 'mgs-btn primary', isLast ? '시작하기' : '다음');
    nextBtn.type = 'button';
    nextBtn.addEventListener('click', () => {
      if (isLast) {
        if (ctx?.state?.flags) ctx.state.flags.introSeen = true;
        close();
      } else {
        pageIdx++;
        shouldResetScroll = true;
        rerender();
      }
    });

    foot.append(prevBtn, countEl, nextBtn);
    body.appendChild(foot);
  }

  function renderTopicList(body, { rerender, setTitle }) {
    setTitle?.('도움말');

    const topBar = el('div', 'mgs-top-bar');
    topBar.append(
      el('span', 'mgs-badge-val', '궁금한 주제를 골라 보세요'),
      el('span', 'mgs-sub-count', `${HELP_TOPICS.length}개 주제`),
    );
    body.appendChild(topBar);

    const list = el('div', 'mgs-list mgs-scroll-list');
    for (const topic of HELP_TOPICS) {
      const iconNode = safeIconEl(topic.icon, 34, topic.title);
      list.appendChild(
        listRow({
          icon: iconNode,
          title: topic.title,
          subtitle: topic.summary,
          right: el('span', 'mgs-help-chevron', '›'),
          onClick() {
            selectedId = topic.id;
            shouldResetScroll = true;
            rerender();
          },
        }),
      );
    }
    body.appendChild(list);
  }

  function renderTopicDetail(body, topic, { rerender, setTitle }) {
    setTitle?.(`도움말 · ${topic.title}`);

    const head = el('div', 'mgs-help-detail-head');
    const backBtn = el('button', 'mgs-btn mgs-help-back', '← 목록');
    backBtn.type = 'button';
    backBtn.addEventListener('click', () => {
      selectedId = null;
      shouldResetScroll = true;
      rerender();
    });

    const titleWrap = el('div', 'mgs-help-detail-title');
    const iconNode = safeIconEl(topic.icon, 28, topic.title);
    if (iconNode) titleWrap.appendChild(iconNode);
    titleWrap.appendChild(el('span', '', topic.title));

    head.append(backBtn, titleWrap);
    body.appendChild(head);

    const scroll = el('div', 'mgs-scroll-list mgs-help-detail-body');
    const visual = buildVisualBox(topic);
    if (visual) scroll.appendChild(visual);

    const stepsWrap = el('div', 'mgs-help-steps');
    topic.steps.forEach((text, i) => {
      const stepCard = el('div', 'mgs-help-step');
      stepCard.append(
        el('span', 'mgs-help-step-num', String(i + 1)),
        el('p', 'mgs-help-step-text', text),
      );
      stepsWrap.appendChild(stepCard);
    });
    scroll.appendChild(stepsWrap);

    body.appendChild(scroll);
  }
}
