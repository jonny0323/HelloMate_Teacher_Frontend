const PALETTE = ['#3A9DE8', '#8856D4', '#1F9E7C', '#E8633A', '#D4508C', '#4C8C4A'];

/** 이름/부서명 등 문자열로부터 항상 같은 색을 뽑아낸다 (백엔드가 색상을 내려주지 않는 항목용). */
export function colorFromString(str = '') {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return PALETTE[hash % PALETTE.length];
}

export function initialOf(str = '') {
  return str.trim().charAt(0) || '?';
}
