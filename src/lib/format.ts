export const won = (n: number) => `${Math.round(n).toLocaleString('ko-KR')}원`;

/** 앞말의 받침에 맞춰 조사를 붙인다. josa('넷플릭스 해지', '을', '를') => '넷플릭스 해지를' */
export function josa(word: string, withBatchim: string, without: string) {
  const code = word.charCodeAt(word.length - 1);
  const isHangul = code >= 0xac00 && code <= 0xd7a3;
  return word + (isHangul && (code - 0xac00) % 28 !== 0 ? withBatchim : without);
}

/** 오늘 이후 가장 가까운 결제일. month가 있으면 1년에 한 번 결제된다 */
export function nextBilling(day: number, month?: number, from = new Date()) {
  const at = (y: number, m: number) => new Date(y, m, Math.min(day, new Date(y, m + 1, 0).getDate()));
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  if (month) {
    const thisYear = at(today.getFullYear(), month - 1);
    return thisYear >= today ? thisYear : at(today.getFullYear() + 1, month - 1);
  }
  const thisMonth = at(today.getFullYear(), today.getMonth());
  return thisMonth >= today ? thisMonth : at(today.getFullYear(), today.getMonth() + 1);
}

export const monthDay = (d: Date) => `${d.getMonth() + 1}월 ${d.getDate()}일`;

export function clock(d = new Date()) {
  const h = d.getHours();
  return `오늘 ${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
}
