const warm = [5, 6, 7, 8, 9, 10];
const cold = [11, 12, 1, 2, 3, 4];
const daytime = [[6, 19]];
const night = [[18, 6]];

function fish(key, name, place, { sell, shadow, sizeCm, weight, shape = 'fish', color, color2, desc,
  hours = 'all', months = 'all', weather = 'any' }) {
  return { id: 'fish_' + key, name, category: 'fish', sell, place, hours, months, weather,
    shadow, sizeCm, weight, desc, icon: { shape, color, color2, scale: 1 } };
}

export const FISH = [
  fish('carp', '잉어', 'river', { sell: 300, shadow: 4, sizeCm: [28, 65], weight: 10, color: '#aa865b', color2: '#78553e', desc: '넓은 비늘이 물살을 따라 한 장씩 빛난다.' }),
  fish('crucian', '붕어', 'pond', { sell: 180, shadow: 3, sizeCm: [12, 32], weight: 13, color: '#bdab75', color2: '#8d7856', desc: '둥근 몸으로 연못 가장자리를 느긋하게 돈다.' }),
  fish('medaka', '송사리', 'pond', { sell: 110, shadow: 1, sizeCm: [2, 4], weight: 16, color: '#c0c9b6', color2: '#838e7e', desc: '손가락보다 작은 몸이 물 위로 살짝 반짝인다.' }),
  fish('catfish', '메기', 'river', { sell: 540, shadow: 5, sizeCm: [35, 75], weight: 6, shape: 'fish_long', color: '#87796e', color2: '#594b45', hours: night, desc: '입가의 긴 수염이 물결마다 흔들린다.' }),
  fish('ayu', '은어', 'river', { sell: 550, shadow: 2, sizeCm: [12, 27], weight: 6, shape: 'fish_long', color: '#b0c4ad', color2: '#8a9e64', months: warm, hours: daytime, desc: '날씬한 몸 양옆으로 옅은 은빛 선이 보인다.' }),
  fish('salmon', '연어', 'rivermouth', { sell: 1050, shadow: 5, sizeCm: [45, 84], weight: 5, color: '#a58c98', color2: '#755565', months: [9, 10, 11], desc: '굵은 꼬리를 저으며 강이 바다와 만나는 곳을 지난다.' }),
  fish('mackerel', '고등어', 'sea', { sell: 210, shadow: 3, sizeCm: [22, 47], weight: 14, color: '#7eaaa7', color2: '#52777e', desc: '푸른 등에 짙은 물결무늬가 새겨져 있다.' }),
  fish('red_seabream', '참돔', 'sea', { sell: 800, shadow: 4, sizeCm: [25, 68], weight: 7, color: '#dc8d87', color2: '#a85d65', hours: daytime, desc: '햇빛 아래 분홍 비늘 사이로 푸른 점이 보인다.' }),
  fish('puffer', '복어', 'sea', { sell: 720, shadow: 3, sizeCm: [15, 38], weight: 6, color: '#bac598', color2: '#72805f', months: cold, desc: '작은 지느러미를 빠르게 저으며 둥글게 돈다.' }),
  fish('olive_flounder', '넙치', 'sea', { sell: 950, shadow: 5, sizeCm: [38, 88], weight: 6, shape: 'fish_flat', color: '#b1a088', color2: '#82705b', desc: '납작한 몸의 두 눈이 같은 쪽에 모여 있다.' }),
  fish('eel', '뱀장어', 'rivermouth', { sell: 1650, shadow: 4, sizeCm: [38, 92], weight: 3, shape: 'eel', color: '#8b8165', color2: '#514a3c', months: warm, hours: night, desc: '긴 몸이 찌 아래를 리본처럼 스쳐 간다.' }),
  fish('goby', '망둑어', 'rivermouth', { sell: 150, shadow: 2, sizeCm: [8, 21], weight: 13, color: '#bfaa8c', color2: '#8f785f', desc: '모래와 닮은 얼룩 덕에 가까이서야 눈에 띈다.' }),
  fish('anchovy', '멸치', 'sea', { sell: 100, shadow: 1, sizeCm: [5, 14], weight: 16, shape: 'fish_long', color: '#a7b7c4', color2: '#637d9a', desc: '한 손에 쏙 들어오는 은빛 바닷물고기다.' }),
  fish('rockfish', '조피볼락', 'sea', { sell: 590, shadow: 4, sizeCm: [21, 54], weight: 7, color: '#8d8d8f', color2: '#575863', hours: night, desc: '짙은 얼룩이 바닷가 바위 그림자에 섞인다.' }),
  fish('loach', '미꾸라지', 'pond', { sell: 410, shadow: 2, sizeCm: [8, 20], weight: 8, shape: 'fish_long', color: '#ad9a72', color2: '#775d46', weather: 'rain', desc: '빗방울 사이로 가느다란 몸이 쏙 빠져나온다.' }),
  fish('korean_chub', '피라미', 'river', { sell: 160, shadow: 2, sizeCm: [8, 18], weight: 14, color: '#a0b2b5', color2: '#a47878', desc: '강가의 얕은 물에서 몸을 돌릴 때 색이 달라 보인다.' }),
  fish('korean_perch', '꺽지', 'river', { sell: 680, shadow: 3, sizeCm: [14, 28], weight: 5, color: '#9da275', color2: '#686c49', months: warm, hours: daytime, desc: '통통한 몸에 어두운 세로줄이 드리워져 있다.' }),
  fish('mandarin_fish', '쏘가리', 'river', { sell: 2500, shadow: 5, sizeCm: [28, 60], weight: 2, color: '#c1a770', color2: '#815338', months: warm, hours: night, desc: '황갈색 몸에 구름 조각 같은 무늬가 퍼져 있다.' }),
  fish('dace', '황어', 'rivermouth', { sell: 620, shadow: 3, sizeCm: [17, 46], weight: 6, color: '#bac5a7', color2: '#c19f76', months: [2, 3, 4, 5], desc: '매끈한 몸이 뒤집힐 때 배 쪽 비늘이 반짝인다.' }),
  fish('trout', '송어', 'river', { sell: 1400, shadow: 4, sizeCm: [24, 66], weight: 4, color: '#b3a6af', color2: '#8e656e', months: cold, hours: daytime, desc: '차가운 물에서 옅은 분홍빛 옆구리를 드러낸다.' }),
  fish('stickleback', '큰가시고기', 'pond', { sell: 320, shadow: 1, sizeCm: [4, 10], weight: 8, color: '#a6aa81', color2: '#a46d54', months: [3, 4, 5, 6], desc: '작은 등에 가시가 지느러미처럼 서 있다.' }),
  fish('goldfish', '금붕어', 'pond', { sell: 460, shadow: 2, sizeCm: [6, 20], weight: 7, color: '#e7a472', color2: '#c87255', hours: daytime, desc: '주황빛 꼬리가 연못 안에서 부채처럼 펴진다.' }),
  fish('mullet', '숭어', 'rivermouth', { sell: 350, shadow: 4, sizeCm: [25, 63], weight: 11, color: '#a7afb2', color2: '#718b91', desc: '은회색 몸이 강어귀의 잔물결을 가른다.' }),
  fish('seabass', '농어', 'rivermouth', { sell: 1350, shadow: 5, sizeCm: [37, 89], weight: 5, color: '#a3b6a3', color2: '#627c7a', weather: 'rain', desc: '비 오는 강어귀에서 길쭉한 그림자가 크게 돈다.' }),
  fish('cutlassfish', '갈치', 'sea', { sell: 1600, shadow: 5, sizeCm: [55, 130], weight: 4, shape: 'eel', color: '#c2cbd7', color2: '#7f91ac', months: warm, hours: night, desc: '은빛 띠처럼 긴 몸이 달빛을 반사한다.' }),
  fish('tuna', '참다랑어', 'sea', { sell: 7600, shadow: 6, sizeCm: [90, 220], weight: 1, shape: 'fish_long', color: '#7d95af', color2: '#4b6282', months: cold, desc: '두툼한 몸 뒤로 갈라진 큰 꼬리가 힘차게 움직인다.' }),
  fish('yellowtail', '방어', 'sea', { sell: 2300, shadow: 5, sizeCm: [44, 112], weight: 3, shape: 'fish_long', color: '#9caf9d', color2: '#c0a65f', months: cold, desc: '푸른 회색 몸 한가운데에 노란 줄이 지나간다.' }),
  fish('horse_mackerel', '전갱이', 'sea', { sell: 240, shadow: 2, sizeCm: [13, 33], weight: 12, color: '#a4b7ab', color2: '#6f8f85', months: warm, desc: '작은 몸을 재빨리 틀 때 꼬리의 윤곽이 선명하다.' }),
  fish('black_porgy', '감성돔', 'sea', { sell: 1200, shadow: 4, sizeCm: [24, 64], weight: 4, color: '#85969e', color2: '#585b69', weather: 'rain', desc: '먹빛 지느러미가 비에 흐려진 물속에서도 눈에 띈다.' }),
  fish('sole', '참서대', 'sea', { sell: 820, shadow: 3, sizeCm: [16, 40], weight: 6, shape: 'fish_flat', color: '#b69e83', color2: '#896c56', months: warm, hours: daytime, desc: '모랫빛 몸이 납작하고 가장자리가 둥글다.' }),
];
