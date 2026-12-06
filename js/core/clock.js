// 실제 시계 연동 (기기의 현지 시각). 하루는 새벽 5시에 바뀐다. 북반구 계절. (Lead 기반 파일, DESIGN.md 3절)
export const DAY_START_HOUR = 5;

const pad = (n) => String(n).padStart(2, '0');

// 게임 날짜 키 'YYYY-MM-DD'. 0~4시는 전날로 친다.
export function gameDayKey(date) {
  const d = new Date(date.getTime());
  if (d.getHours() < DAY_START_HOUR) d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function dayKeyToUTC(key) {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

// b - a (일). 같은 날이면 0.
export function daysBetween(keyA, keyB) {
  return Math.round((dayKeyToUTC(keyB) - dayKeyToUTC(keyA)) / 86400000);
}

export function addDays(key, n) {
  const t = new Date(dayKeyToUTC(key) + n * 86400000);
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

// 게임 날짜 키의 요일 0(일)~6(토)
export function weekday(key) {
  return new Date(dayKeyToUTC(key)).getUTCDay();
}

// 생물 출현·계절은 실제 달력의 달(1~12)을 쓴다.
export function month(date) {
  return date.getMonth() + 1;
}

export function seasonOfMonth(m) {
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  if (m >= 9 && m <= 11) return 'autumn';
  return 'winter';
}

export function season(date) {
  return seasonOfMonth(month(date));
}

export function hour(date) {
  return date.getHours();
}

// dawn 5~7, day 8~16, evening 17~18, night 19~4
export function timeOfDay(date) {
  const h = date.getHours();
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 17) return 'day';
  if (h >= 17 && h < 19) return 'evening';
  return 'night';
}

// 화면 밝기 0.35(한밤)~1(낮). 분 단위로 부드럽게 변한다.
export function lightLevel(date) {
  const t = date.getHours() + date.getMinutes() / 60;
  const NIGHT = 0.35;
  if (t >= 8 && t < 17) return 1;
  if (t >= 5 && t < 8) return NIGHT + (1 - NIGHT) * ((t - 5) / 3);
  if (t >= 17 && t < 20) return 1 - (1 - NIGHT) * ((t - 17) / 3);
  return NIGHT;
}

// 시간 범위 [시작, 끝) 시. 끝이 시작보다 작으면 자정을 넘는다. 'all' 또는 [0,24]는 하루 종일.
export function inHourRange(h, range) {
  if (range === 'all') return true;
  const [s, e] = range;
  if (s === e) return true;
  return s < e ? h >= s && h < e : h >= s || h < e;
}

// hours: 'all' 또는 범위 배열 [[9,16],[21,4]]
export function inHours(h, hours) {
  if (hours === 'all') return true;
  return hours.some((r) => inHourRange(h, r));
}

// months: 'all' 또는 달 번호 배열 [6,7,8]
export function inMonths(m, months) {
  return months === 'all' || months.includes(m);
}
