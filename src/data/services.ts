import type { ImageSourcePropType } from 'react-native';

export const logos = {
  netflix: require('@assets/logos/netflix.png'),
  youtube: require('@assets/logos/youtube.png'),
  tving: require('@assets/logos/tving.png'),
  wavve: require('@assets/logos/wavve.png'),
  watcha: require('@assets/logos/watcha.png'),
  disney: require('@assets/logos/disney.png'),
  spotify: require('@assets/logos/spotify.png'),
  melon: require('@assets/logos/melon.png'),
  chatgpt: require('@assets/logos/chatgpt.png'),
  claude: require('@assets/logos/claude.png'),
  coupang: require('@assets/logos/coupang.png'),
  genie: require('@assets/logos/genie.png'),
  flo: require('@assets/logos/flo.png'),
  coupangplay: require('@assets/logos/coupangplay.png'),
  naverplus: require('@assets/logos/naverplus.png'),
  applemusic: require('@assets/logos/applemusic.png'),
  baemin: require('@assets/logos/baemin.png'),
  kurly: require('@assets/logos/kurly.png'),
  notion: require('@assets/logos/notion.png'),
  gemini: require('@assets/logos/gemini.png'),
  canva: require('@assets/logos/canva.png'),
} as const satisfies Record<string, ImageSourcePropType>;

export type ServiceId = keyof typeof logos;
export type Plan = { name: string; price: number };

export type Service = {
  id: ServiceId;
  /** 버블 안의 짧은 이름 */
  label: string;
  name: string;
  site: string;
  plans: Plan[];
  /** 처음 골랐을 때 선택되는 요금제 */
  defaultPlan: number;
  /** 임시 데이터: 실제 결제일은 메일 분석 결과로 바뀐다 */
  day: number;
  /** 버블판에 놓이는 순서. 앞일수록 가운데 */
  order: number;
  /** 골랐을 때 버블 지름 */
  bubble: number;
};

const one = (name: string, price: number): Plan[] => [{ name, price }];

// 가격은 모두 디자인 시안 기준 임시 데이터. 백엔드를 붙일 때 교체한다.
export const services: Service[] = [
  { id: 'netflix', label: '넷플릭스', name: '넷플릭스', site: 'netflix.com', plans: [{ name: '광고형', price: 5500 }, { name: '스탠다드', price: 13500 }, { name: '프리미엄', price: 17000 }], defaultPlan: 1, day: 14, order: 0, bubble: 122 },
  { id: 'youtube', label: '유튜브 프리미엄', name: '유튜브 프리미엄', site: 'youtube.com', plans: one('개인', 14900), defaultPlan: 0, day: 3, order: 1, bubble: 116 },
  { id: 'tving', label: '티빙', name: '티빙', site: 'tving.com', plans: [{ name: '광고형', price: 5500 }, { name: '베이직', price: 9500 }, { name: '스탠다드', price: 13500 }], defaultPlan: 1, day: 6, order: 7, bubble: 102 },
  { id: 'wavve', label: '웨이브', name: '웨이브', site: 'wavve.com', plans: [{ name: '베이직', price: 7900 }, { name: '스탠다드', price: 10900 }, { name: '프리미엄', price: 13900 }], defaultPlan: 1, day: 11, order: 11, bubble: 96 },
  { id: 'watcha', label: '왓챠', name: '왓챠', site: 'watcha.com', plans: [{ name: '베이직', price: 7900 }, { name: '프리미엄', price: 12900 }], defaultPlan: 0, day: 22, order: 14, bubble: 96 },
  { id: 'disney', label: '디즈니+', name: '디즈니플러스', site: 'disneyplus.com', plans: [{ name: '스탠다드', price: 9900 }, { name: '프리미엄', price: 13900 }], defaultPlan: 0, day: 21, order: 6, bubble: 106 },
  { id: 'spotify', label: '스포티파이', name: '스포티파이', site: 'spotify.com', plans: one('개인', 11990), defaultPlan: 0, day: 9, order: 4, bubble: 108 },
  { id: 'melon', label: '멜론', name: '멜론', site: 'melon.com', plans: one('스트리밍', 7900), defaultPlan: 0, day: 5, order: 8, bubble: 100 },
  { id: 'chatgpt', label: '챗GPT', name: '챗GPT', site: 'chatgpt.com', plans: one('플러스', 29000), defaultPlan: 0, day: 27, order: 3, bubble: 110 },
  { id: 'claude', label: '클로드', name: '클로드', site: 'claude.ai', plans: one('프로', 29000), defaultPlan: 0, day: 16, order: 10, bubble: 100 },
  { id: 'coupang', label: '쿠팡 와우', name: '쿠팡 와우', site: 'coupang.com', plans: one('월간', 7890), defaultPlan: 0, day: 1, order: 2, bubble: 108 },
  { id: 'genie', label: '지니', name: '지니', site: 'genie.co.kr', plans: one('스트리밍', 8400), defaultPlan: 0, day: 8, order: 17, bubble: 96 },
  { id: 'flo', label: '플로', name: '플로', site: 'music-flo.com', plans: one('스트리밍', 7900), defaultPlan: 0, day: 12, order: 19, bubble: 96 },
  { id: 'coupangplay', label: '쿠팡플레이', name: '쿠팡플레이', site: 'coupangplay.com', plans: one('스포츠 패스', 9900), defaultPlan: 0, day: 19, order: 15, bubble: 98 },
  { id: 'naverplus', label: '네이버플러스', name: '네이버플러스', site: 'nid.naver.com/membership', plans: one('월간', 4900), defaultPlan: 0, day: 18, order: 5, bubble: 108 },
  { id: 'applemusic', label: '애플뮤직', name: '애플뮤직', site: 'music.apple.com', plans: one('개인', 8900), defaultPlan: 0, day: 25, order: 12, bubble: 96 },
  { id: 'baemin', label: '배민클럽', name: '배민클럽', site: 'baemin.com', plans: one('월간', 3990), defaultPlan: 0, day: 4, order: 9, bubble: 100 },
  { id: 'gemini', label: '제미나이', name: '제미나이', site: 'gemini.google.com', plans: one('Pro', 29000), defaultPlan: 0, day: 13, order: 13, bubble: 96 },
  { id: 'kurly', label: '컬리멤버스', name: '컬리멤버스', site: 'kurly.com', plans: one('월간', 1900), defaultPlan: 0, day: 2, order: 16, bubble: 98 },
  { id: 'notion', label: '노션', name: '노션', site: 'notion.so', plans: one('플러스', 14000), defaultPlan: 0, day: 17, order: 18, bubble: 96 },
  { id: 'canva', label: '캔바', name: '캔바', site: 'canva.com', plans: one('프로', 14000), defaultPlan: 0, day: 20, order: 20, bubble: 96 },
];

export const serviceById = Object.fromEntries(services.map((s) => [s.id, s])) as Record<ServiceId, Service>;
export const isServiceId = (id: string): id is ServiceId => id in serviceById;
export const logoOf = (id?: string | null) => (id && isServiceId(id) ? logos[id] : undefined);

/** 다른 이용자 평균. 임시 데이터 */
export const AVERAGE_SPEND = 54000;

/** 메일함에서 새로 찾는 구독. 임시 데이터 */
export const mailFindings: { id: ServiceId; name: string; plan: string; price: number; day: number; month?: number; note: string }[] = [
  { id: 'tving', name: '티빙', plan: '베이직', price: 10900, day: 6, note: '무료 체험 끝나고 정기결제 중' },
  { id: 'melon', name: '멜론', plan: '스트리밍', price: 7900, day: 5, note: '결제 메일 매달 5일' },
  { id: 'canva', name: '캔바 프로', plan: '연간', price: 5000, day: 20, month: 3, note: '연간 결제, 다음 결제 3월' },
];

/** 가입만 하고 안 쓰는 계정. 임시 데이터 */
export const idleAccounts: { id: ServiceId; name: string; note: string; hasCard: boolean }[] = [
  { id: 'watcha', name: '왓챠', note: '마지막 로그인 8개월 전', hasCard: false },
  { id: 'tving', name: '티빙', note: '무료 체험 끝남, 카드 등록됨', hasCard: true },
  { id: 'canva', name: '캔바', note: '마지막 로그인 1년 전', hasCard: false },
];
