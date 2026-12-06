// 한국어 받침 판별 및 조사 선택 도우미

const TRAILING_PUNCT_RE = /[\s'"’”)\]}>!?.,]+$/;
const RIEUL_JONG = 8;

const DIGIT_JONG = {
  0: 1, // 영
  1: RIEUL_JONG, // 일
  2: 0, // 이
  3: 1, // 삼
  4: 0, // 사
  5: 0, // 오
  6: 1, // 육
  7: RIEUL_JONG, // 칠
  8: RIEUL_JONG, // 팔
  9: 0, // 구
};

const PAIRS = {
  '을/를': ['을', '를', false],
  '을': ['을', '를', false],
  '를': ['을', '를', false],
  '을(를)': ['을', '를', false],
  '이/가': ['이', '가', false],
  '이': ['이', '가', false],
  '가': ['이', '가', false],
  '이(가)': ['이', '가', false],
  '은/는': ['은', '는', false],
  '은': ['은', '는', false],
  '는': ['은', '는', false],
  '은(는)': ['은', '는', false],
  '과/와': ['과', '와', false],
  '과': ['과', '와', false],
  '와': ['과', '와', false],
  '과(와)': ['과', '와', false],
  '으로/로': ['으로', '로', true],
  '으로': ['으로', '로', true],
  '로': ['으로', '로', true],
  '(으)로': ['으로', '로', true],
  '이라/라': ['이라', '라', false],
  '이라': ['이라', '라', false],
  '라': ['이라', '라', false],
  '이야/야': ['이야', '야', false],
  '이야': ['이야', '야', false],
  '야': ['이야', '야', false],
  '이랑/랑': ['이랑', '랑', false],
  '이랑': ['이랑', '랑', false],
  '랑': ['이랑', '랑', false],
  '아/야': ['아', '야', false],
};

// 마지막 유의미 문자의 종성 번호(0: 받침 없음, 8: ㄹ 받침, 그 외: 받침 있음) 반환
export function batchimCode(word) {
  const cleaned = String(word ?? '').replace(TRAILING_PUNCT_RE, '');
  if (!cleaned) return 0;
  const ch = cleaned[cleaned.length - 1];
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    return (code - 0xac00) % 28;
  }
  if (ch >= '0' && ch <= '9') {
    return DIGIT_JONG[ch];
  }
  return 0;
}

export function hasBatchim(word) {
  return batchimCode(word) !== 0;
}

// 단어에 알맞은 조사 문자열만 반환한다.
export function pickJosa(word, pair) {
  const key = String(pair ?? '').trim();
  const entry = PAIRS[key];
  let withBatchim;
  let withoutBatchim;
  let rieulLikeVowel = false;

  if (entry) {
    [withBatchim, withoutBatchim, rieulLikeVowel] = entry;
  } else if (key.includes('/')) {
    const [a, b] = key.split('/');
    withBatchim = a;
    withoutBatchim = b;
    rieulLikeVowel = a === '으로' && b === '로';
  } else {
    return key;
  }

  const jong = batchimCode(word);
  if (jong === 0) return withoutBatchim;
  if (rieulLikeVowel && jong === RIEUL_JONG) return withoutBatchim;
  return withBatchim;
}

// 단어 뒤에 받침에 맞는 조사를 붙여 반환한다. 예: josa('붕어', '을/를') -> '붕어를'
export function josa(word, pair) {
  const base = String(word ?? '');
  return base + pickJosa(base, pair);
}
