import type { ServiceId } from './services';

export type Category = 'OTT' | '음악' | 'AI' | '쇼핑' | '통신사' | '카드';
export const categories: Category[] = ['OTT', '음악', 'AI', '쇼핑', '통신사', '카드'];

export type StoreItem = {
  id: string;
  title: string;
  sub: string;
  tags: Category[];
  logos: ServiceId[];
  /** 에이전트에게 맡길 일 이름과 순서 */
  task: string;
  steps: [string, string];
};

// 혜택 내용은 디자인 시안 기준 임시 데이터. 실제 제휴 조건을 확인하고 교체한다.
export const featured: (StoreItem & { eyebrow: string; bg: string })[] = [
  { id: 'ott', eyebrow: '이달의 절약', title: 'OTT 두 개를 하나로', sub: '넷플릭스와 티빙을 네이버플러스\n하나로 보면 매달 9,000원 아껴요', bg: '#FFEDD5', tags: ['OTT'], logos: ['netflix', 'tving', 'naverplus'], task: '네이버플러스로 OTT 합치기', steps: ['네이버플러스 멤버십에서 지금 고를 수 있는 OTT 혜택을 확인해줘', '내가 혜택을 고르면 연결하고, 겹치는 구독은 해지 화면까지 가줘'] },
  { id: 'wow', eyebrow: '새로 나온 혜택', title: '쿠팡 와우 회원이라면', sub: '쿠팡플레이로 디즈니+ 일부 작품을\n추가 요금 없이 봐요', bg: '#E8EEFB', tags: ['OTT', '쇼핑'], logos: ['coupangplay', 'disney'], task: '쿠팡플레이 혜택 연결하기', steps: ['쿠팡플레이에 쿠팡 와우 계정으로 로그인해줘', '추가 요금 없이 볼 수 있는 디즈니+ 작품 목록을 보여줘'] },
];

export const packs: (StoreItem & { bg: string; benefit: string })[] = [
  { id: 'duo', title: '음악 둘이 나눠 듣기', sub: '스포티파이 듀오로', benefit: '매달 2,990원 아껴요', bg: '#E3F7EA', tags: ['음악'], logos: ['spotify'], task: '스포티파이 듀오로 바꾸기', steps: ['spotify.com에 로그인해서 요금제 변경으로 가줘', '듀오 요금제를 고르고 결제 전에 나에게 금액을 확인받아줘'] },
  { id: 'ai', title: 'AI 구독 정리', sub: '챗GPT와 클로드 중 하나만', benefit: '매달 29,000원 아껴요', bg: '#F2F2F7', tags: ['AI'], logos: ['chatgpt', 'claude'], task: 'AI 구독 하나로 줄이기', steps: ['챗GPT와 클로드 중 어떤 걸 남길지 먼저 나에게 물어봐', '남기지 않는 쪽의 구독 관리로 가서 해지해줘'] },
  { id: 'delivery', title: '배달비 0원', sub: '배민클럽과 쿠팡 와우', benefit: '겹치는 혜택 정리', bg: '#FFF1E6', tags: ['쇼핑'], logos: ['baemin', 'coupang'], task: '겹치는 배달 혜택 줄이기', steps: ['배민클럽과 쿠팡 와우의 최근 이용 내역을 비교해줘', '덜 쓰는 쪽의 해지 화면까지 가줘'] },
  { id: 'kurly', title: '장보기 멤버십', sub: '컬리멤버스 첫 달', benefit: '매달 1,900원 아껴요', bg: '#F3EAFB', tags: ['쇼핑'], logos: ['kurly'], task: '컬리멤버스 첫 달 혜택 받기', steps: ['kurly.com에 로그인해서 컬리멤버스로 가줘', '첫 달 혜택이 적용되는지 확인하고 가입해줘'] },
];

export const deals: StoreItem[] = [
  { id: 'youtube', title: '유튜브 프리미엄 30% 할인', sub: '신한카드 구독 할인', tags: ['카드', 'OTT'], logos: ['youtube'], task: '유튜브 신한카드 할인 신청하기', steps: ['신한카드 홈페이지에서 구독 할인 행사를 찾아줘', '대상 카드인지 확인하고 유튜브 프리미엄 결제 카드를 바꿔줘'] },
  { id: 'netflix', title: '넷플릭스 광고형 무료', sub: 'SKT 우주패스 가입 시', tags: ['통신사', 'OTT'], logos: ['netflix'], task: 'SKT 넷플릭스 혜택 신청하기', steps: ['T우주에서 넷플릭스가 들어 있는 우주패스를 찾아줘', '내 요금제로 받을 수 있는지 확인하고 신청해줘'] },
  { id: 'melon', title: '멜론 첫 3개월 100원', sub: 'KT 멤버십 혜택', tags: ['통신사', '음악'], logos: ['melon'], task: 'KT 멜론 혜택 신청하기', steps: ['KT 멤버십에서 멜론 혜택을 찾아줘', '3개월 뒤 요금을 알려주고 신청해줘'] },
  { id: 'genie', title: '지니뮤직 6개월 반값', sub: 'LG U+ 요금제 제휴', tags: ['통신사', '음악'], logos: ['genie'], task: 'LG U+ 지니뮤직 혜택 신청하기', steps: ['LG U+ 멤버십에서 지니뮤직 제휴 혜택을 찾아줘', '내 요금제로 받을 수 있는지 확인하고 신청해줘'] },
  { id: 'notion', title: '노션 플러스 1년 무료', sub: '대학생 인증 시', tags: ['AI'], logos: ['notion'], task: '노션 학생 혜택 신청하기', steps: ['notion.so 설정에서 학생 혜택을 찾아줘', '학교 메일 인증까지 마치면 적용 기간을 알려줘'] },
];
