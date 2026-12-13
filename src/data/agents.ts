import type { ImageSourcePropType } from 'react-native';

export type AgentId =
  | 'chatgpt' | 'claude' | 'gemini' | 'pickle' | 'aside' | 'comet'
  | 'operaneon' | 'genspark' | 'manus' | 'fellou' | 'copilot' | 'etc';

export type Agent = {
  id: AgentId;
  name: string;
  logo?: ImageSourcePropType;
  url?: string;
  korean?: boolean;
  /** 프롬프트를 붙여넣는 곳. 뒤에 '에 붙여넣어요'가 온다 */
  target: string;
  desc?: string;
  /** 이 에이전트를 쓸 수 있는 구독 */
  subscription?: string;
};

// 로고는 앱스토어 또는 각 공식 사이트의 앱 아이콘
export const agents: Agent[] = [
  { id: 'chatgpt', name: 'ChatGPT', logo: require('@assets/logos/chatgpt.png'), url: 'https://chatgpt.com', target: 'ChatGPT 에이전트 모드', subscription: 'chatgpt' },
  { id: 'claude', name: 'Claude', logo: require('@assets/logos/claude.png'), url: 'https://claude.ai', target: 'Claude 브라우저 확장', subscription: 'claude' },
  { id: 'gemini', name: 'Gemini', logo: require('@assets/logos/gemini.png'), url: 'https://gemini.google.com', target: 'Gemini 대화창', subscription: 'gemini' },
  { id: 'pickle', name: '피클', logo: require('@assets/logos/pickle.png'), url: 'https://pickle.com', korean: true, target: '피클 대화창', desc: '앱에서 부탁하면 클라우드 브라우저로 대신 처리해요' },
  { id: 'aside', name: 'Aside', logo: require('@assets/logos/aside.png'), url: 'https://aside.com', korean: true, target: 'Aside 대화창', desc: '로그인된 사이트를 사람처럼 조작하는 브라우저' },
  { id: 'comet', name: 'Comet', logo: require('@assets/logos/comet.png'), url: 'https://www.perplexity.ai/comet', target: 'Comet 어시스턴트', desc: '퍼플렉시티의 에이전트 브라우저' },
  { id: 'operaneon', name: 'Opera Neon', logo: require('@assets/logos/operaneon.png'), url: 'https://www.operaneon.com', target: 'Opera Neon 대화창', desc: '로그인된 페이지에서 대신 행동하는 브라우저' },
  { id: 'genspark', name: 'Genspark', logo: require('@assets/logos/genspark.png'), url: 'https://www.genspark.ai', target: 'Genspark 대화창', desc: '자동 실행 워크플로가 있는 AI 브라우저' },
  { id: 'manus', name: 'Manus', logo: require('@assets/logos/manus.png'), url: 'https://manus.im', target: 'Manus 대화창', desc: '여러 단계 작업을 알아서 하는 범용 에이전트' },
  { id: 'fellou', name: 'Fellou', logo: require('@assets/logos/fellou.png'), url: 'https://fellou.ai', target: 'Fellou 대화창', desc: '여러 단계 웹 작업을 하는 AI 브라우저' },
  { id: 'copilot', name: 'Copilot', logo: require('@assets/logos/copilot.png'), url: 'https://copilot.microsoft.com', target: 'Edge의 Copilot', desc: 'Edge의 Browse with Copilot' },
  { id: 'etc', name: '기타', target: '쓰고 있는 에이전트' },
];

export const agentById = Object.fromEntries(agents.map((a) => [a.id, a])) as Record<AgentId, Agent>;
export const PARTNER_COUNT = agents.length - 1;

export const agentPlans: { agent: AgentId; name: string; price: string; desc: string; url: string; best?: boolean }[] = [
  { agent: 'chatgpt', name: 'ChatGPT Plus', price: '월 29,000원', desc: '에이전트 모드로 웹사이트에 직접 들어가 해지와 변경을 처리해요', url: 'https://chatgpt.com/pricing', best: true },
  { agent: 'claude', name: 'Claude Pro', price: '월 약 29,000원', desc: '브라우저 확장으로 사이트를 대신 조작해요', url: 'https://claude.com/pricing' },
  { agent: 'gemini', name: 'Google AI Pro', price: '월 29,000원', desc: '구글 계정으로 가입한 서비스를 정리할 때 편해요', url: 'https://one.google.com/about/google-ai-plans' },
];
