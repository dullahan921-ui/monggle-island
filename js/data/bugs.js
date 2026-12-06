const spring = [3, 4, 5];
const summer = [6, 7, 8];
const autumn = [9, 10, 11];
const warm = [4, 5, 6, 7, 8, 9, 10];
const day = [[7, 18]];
const night = [[19, 6]];

function bug(key, name, spot, { sell, alert, weight, shape, color, color2, desc,
  hours = 'all', months = 'all', weather = 'dry', wary = false }) {
  return { id: 'bug_' + key, name, category: 'bug', sell, spot, hours, months, weather,
    alert, wary, weight, desc, icon: { shape, color, color2, scale: 1 } };
}

export const BUGS = [
  bug('cabbage_white', '배추흰나비', 'air', { sell: 130, alert: 2, weight: 15, shape: 'bug_butterfly', color: '#eee5ce', color2: '#77737b', months: warm, hours: day, desc: '흰 날개 끝에 작은 먹점이 찍혀 있다.' }),
  bug('swallowtail', '호랑나비', 'flower', { sell: 460, alert: 2.5, weight: 8, shape: 'bug_butterfly', color: '#e1c878', color2: '#575064', months: warm, hours: day, desc: '노란 날개 위 검은 줄무늬가 꽃밭에서 먼저 보인다.' }),
  bug('rhinoceros_beetle', '장수풍뎅이', 'tree', { sell: 1350, alert: 3, weight: 5, shape: 'bug_beetle', color: '#89624d', color2: '#51413f', months: summer, hours: night, desc: '단단한 몸 앞에 갈라진 뿔을 세우고 있다.' }),
  bug('stag_beetle', '사슴벌레', 'tree', { sell: 2500, alert: 3.5, weight: 3, shape: 'bug_beetle', color: '#755b50', color2: '#45383f', months: summer, hours: night, wary: true, desc: '사슴뿔처럼 보이는 큰 턱이 나무껍질 밖으로 나온다.' }),
  bug('scarlet_dragonfly', '고추잠자리', 'air', { sell: 380, alert: 2.5, weight: 9, shape: 'bug_dragonfly', color: '#cf6a60', color2: '#e3b8a3', months: [7, 8, 9, 10], hours: day, desc: '붉은 몸을 곧게 뻗고 풀밭 위를 가로지른다.' }),
  bug('cicada', '매미', 'tree', { sell: 260, alert: 2, weight: 13, shape: 'bug_cicada', color: '#888360', color2: '#695044', months: summer, hours: [[8, 19]], desc: '나무 그늘에서 울음이 먼저 들려온다.' }),
  bug('firefly', '반딧불이', 'air', { sell: 1150, alert: 3, weight: 4, shape: 'bug_firefly', color: '#695d5b', color2: '#e0de78', months: summer, hours: night, wary: true, desc: '풀 끝 가까이 조그만 연둣빛을 켰다 끈다.' }),
  bug('ladybug', '무당벌레', 'flower', { sell: 210, alert: 1.5, weight: 12, shape: 'bug_ladybug', color: '#d56d60', color2: '#4e4952', months: warm, hours: day, desc: '잎을 타고 오르는 빨간 등 위에 둥근 점이 있다.' }),
  bug('snail', '달팽이', 'weed', { sell: 190, alert: 1.5, weight: 11, shape: 'bug_snail', color: '#bc956e', color2: '#8c9b75', weather: 'rain', desc: '빗물에 젖은 잎 사이로 나선 모양 집을 옮긴다.' }),
  bug('hermit_crab', '소라게', 'beach', { sell: 310, alert: 2, weight: 11, shape: 'bug_snail', color: '#ccaa82', color2: '#b67260', weather: 'any', desc: '조개껍데기가 모래 위를 움직이면 이 녀석일지도 모른다.' }),
  bug('water_strider', '소금쟁이', 'water', { sell: 170, alert: 2, weight: 12, shape: 'bug_spider', color: '#70695d', color2: '#a38d76', months: warm, hours: day, desc: '가느다란 다리가 물 위에 작은 동그라미를 만든다.' }),
  bug('wasp', '말벌', 'none', { sell: 750, alert: 3.5, weight: 0, shape: 'bug_bee', color: '#e0ab62', color2: '#5c4743', weather: 'any', wary: true, desc: '나무에서 벌집이 떨어졌을 때 갑자기 모습을 드러낸다.' }),
  bug('ant', '개미', 'ground', { sell: 90, alert: 1.5, weight: 16, shape: 'bug_ant', color: '#74544d', color2: '#ad7868', desc: '흙길의 작은 틈마다 멈췄다가 다시 걷는다.' }),
  bug('pill_bug', '공벌레', 'rock', { sell: 140, alert: 1.5, weight: 14, shape: 'bug_beetle', color: '#8b8795', color2: '#62616d', weather: 'any', desc: '놀라면 회색 몸을 동그랗게 만다.' }),
  bug('ground_beetle', '길앞잡이', 'ground', { sell: 820, alert: 4, weight: 4, shape: 'bug_beetle', color: '#7f9f79', color2: '#566f5e', months: warm, hours: day, wary: true, desc: '풀밭 사이 드러난 흙 위를 초록빛 몸으로 달린다.' }),
  bug('cricket', '왕귀뚜라미', 'weed', { sell: 280, alert: 2.5, weight: 9, shape: 'bug_grasshopper', color: '#8c7167', color2: '#645552', months: autumn, hours: night, desc: '저녁이 깊으면 풀숲에서 짧은 울음이 반복된다.' }),
  bug('grasshopper', '벼메뚜기', 'weed', { sell: 250, alert: 2, weight: 11, shape: 'bug_grasshopper', color: '#a4b978', color2: '#738a59', months: [6, 7, 8, 9, 10], hours: day, desc: '풀색 몸을 감추다가 긴 뒷다리로 뛰어오른다.' }),
  bug('mantis', '사마귀', 'flower', { sell: 660, alert: 3, weight: 6, shape: 'bug_grasshopper', color: '#93b38b', color2: '#63866c', months: [6, 7, 8, 9, 10], hours: day, desc: '접어 둔 앞다리 아래로 기다란 몸이 흔들린다.' }),
  bug('jumping_spider', '깡충거미', 'weed', { sell: 200, alert: 2, weight: 12, shape: 'bug_spider', color: '#8f797c', color2: '#5f5058', desc: '커다란 앞쪽 눈을 돌리더니 잎 하나를 훌쩍 건넌다.' }),
  bug('orb_weaver', '무당거미', 'tree', { sell: 520, alert: 2.5, weight: 7, shape: 'bug_spider', color: '#c5a96c', color2: '#6b6557', months: autumn, desc: '나무 사이에 걸린 가는 실 한가운데에서 쉰다.' }),
  bug('bee', '꿀벌', 'flower', { sell: 290, alert: 2, weight: 12, shape: 'bug_bee', color: '#e5bf71', color2: '#735549', months: warm, hours: day, desc: '꽃에서 꽃으로 이동하며 둥글게 윙윙거린다.' }),
  bug('bumblebee', '뒤영벌', 'flower', { sell: 550, alert: 2.5, weight: 7, shape: 'bug_bee', color: '#d8ad68', color2: '#654e47', months: spring, hours: day, desc: '통통한 털복숭이 몸이 꽃잎을 부드럽게 누른다.' }),
  bug('silk_moth', '누에나방', 'tree', { sell: 460, alert: 2, weight: 6, shape: 'bug_moth', color: '#dfd7be', color2: '#ac9885', months: summer, hours: night, desc: '가지 아래에서 크림색 날개를 지붕처럼 접는다.' }),
  bug('hawk_moth', '박각시', 'air', { sell: 740, alert: 3, weight: 5, shape: 'bug_moth', color: '#a39182', color2: '#736075', months: warm, hours: night, desc: '어두워질 무렵 꽃 근처에서 날개를 빠르게 떤다.' }),
  bug('dung_beetle', '쇠똥구리', 'ground', { sell: 640, alert: 2.5, weight: 6, shape: 'bug_beetle', color: '#757d83', color2: '#50565f', months: warm, hours: day, desc: '동그란 흙덩이만 한 짐을 굴리며 지나간다.' }),
  bug('diving_beetle', '물방개', 'water', { sell: 970, alert: 3, weight: 5, shape: 'bug_beetle', color: '#667e76', color2: '#bbac71', months: warm, weather: 'any', desc: '넓적한 뒷다리를 노처럼 쓰며 물가를 지난다.' }),
  bug('water_scorpion', '물장군', 'water', { sell: 2000, alert: 4, weight: 2, shape: 'bug_beetle', color: '#997e64', color2: '#625342', months: summer, hours: night, weather: 'any', wary: true, desc: '물 위에 올라오면 넓적한 몸의 테두리가 드러난다.' }),
  bug('peacock', '공작나비', 'air', { sell: 1200, alert: 3.5, weight: 4, shape: 'bug_butterfly', color: '#b76b57', color2: '#816a96', months: warm, hours: day, wary: true, desc: '날개 네 곳의 눈 모양 무늬가 펼칠 때 한꺼번에 보인다.' }),
  bug('antlion', '명주잠자리', 'air', { sell: 590, alert: 2.5, weight: 7, shape: 'bug_dragonfly', color: '#a29776', color2: '#c8c3a1', months: summer, hours: [[17, 23]], desc: '가느다란 날개가 해 질 무렵 풀 그림자에 겹친다.' }),
  bug('earwig', '집게벌레', 'rock', { sell: 220, alert: 2, weight: 9, shape: 'bug_ant', color: '#a77962', color2: '#634e50', months: [3, 4, 5, 6, 7, 8, 9, 10, 11], hours: night, weather: 'any', desc: '돌이 들리면 꼬리 끝의 작은 집게를 드러낸다.' }),
];
