export const VILLAGERS = [
  { id: 'bori', name: '보리', species: 'rabbit', personality: 'lively', colors: { body: '#e7c69c', accent: '#f3a99f' }, likes: ['fruit', 'flower'], catchphrase: '깡총!', birthday: { month: 3, day: 21 } },
  { id: 'mungchi', name: '뭉치', species: 'bear', personality: 'lazy', colors: { body: '#ad8b72', accent: '#e4bd93' }, likes: ['fruit', 'material'], catchphrase: '천천히 말이야.', birthday: { month: 11, day: 8 } },
  { id: 'nabi', name: '나비', species: 'cat', personality: 'picky', colors: { body: '#b9afca', accent: '#f3d8b9' }, likes: ['fish', 'elegant'], catchphrase: '흠, 제법이네.', birthday: { month: 4, day: 17 } },
  { id: 'ggwaksun', name: '꽥순', species: 'duck', personality: 'kind', colors: { body: '#f0dc9f', accent: '#eaa475' }, likes: ['flower', 'shell'], catchphrase: '꽥, 다행이야.', birthday: { month: 6, day: 12 } },
  { id: 'doto', name: '도토', species: 'squirrel', personality: 'lively', colors: { body: '#c58b62', accent: '#f1cba0' }, likes: ['bug', 'material'], catchphrase: '꼬리 톡!', birthday: { month: 9, day: 26 } },
  { id: 'baduk', name: '바둑', species: 'dog', personality: 'lazy', colors: { body: '#e7d5b9', accent: '#846e68' }, likes: ['furniture', 'natural'], catchphrase: '한숨 돌리자.', birthday: { month: 2, day: 3 } },
  { id: 'eoreum', name: '얼음', species: 'penguin', personality: 'picky', colors: { body: '#7d9eb5', accent: '#efe7d0' }, likes: ['fish', 'simple'], catchphrase: '딱 좋아.', birthday: { month: 1, day: 14 } },
  { id: 'gureum', name: '구름', species: 'sheep', personality: 'kind', colors: { body: '#e6dce4', accent: '#ac94b2' }, likes: ['flower', 'cozy'], catchphrase: '몽실몽실.', birthday: { month: 12, day: 6 } },
];

export const NPCS = [
  { id: 'bamsongi', name: '밤송이', species: 'hedgehog', scene: 'shop', lines: [
    '솔방울상회에 어서 오세요. 도구와 씨앗은 매일 준비해 두어요.',
    '가방에서 팔 물건을 골라 주세요. 진열된 가구는 날마다 달라져요.',
    '상회는 아침 여덟 시에 열고 밤 열 시에 닫아요.',
  ] },
  { id: 'mulgyeol', name: '물결', species: 'otter', scene: 'office', lines: [
    '마을 사무소에 오신 걸 환영해요. 텐트 자리는 광장 가까이에 마련했어요.',
    '이사 비용을 갚으면 집을 늘릴 수 있어요. 별도장 교환도 여기서 도와드려요.',
    '도구를 만들고 싶다면 여기 작업대를 써 보세요.',
  ] },
  { id: 'neurit', name: '느릿', species: 'turtle', scene: 'museum', lines: [
    '박물관에 오셨군요. 물고기, 곤충, 화석 전시실이 하나씩 있어요.',
    '아직 전시하지 않은 표본을 한 점씩 기부받아요.',
    '이름을 모르는 화석이라면 내가 천천히 살펴볼게요.',
  ] },
];
