/** 안내 그림 속 요소. 좌표는 240x250 화면 기준 */
export type El =
  | { k: 'text'; x: number; y: number; s: string; size?: number; w?: 400 | 500 | 700; color?: string; underline?: boolean }
  | { k: 'block'; x: number; y: number; w: number; h: number }
  | { k: 'row'; y: number; label: string; right?: string; on?: boolean }
  | { k: 'radio'; y: number; label: string; color: string }
  | { k: 'save'; y: number; bg: string; color: string }
  | { k: 'search'; y: number; label: string }
  | { k: 'popup'; y: number; title: string; code: string; note: string }
  | { k: 'focus'; x: number; y: number; w: number; h: number }
  | { k: 'tap'; x: number; y: number };

export type Guide = {
  title: string;
  desc: string;
  url: string;
  brand?: { name: string; bg: string; color: string };
  heading: string;
  els: El[];
};

export type Provider = {
  id: 'gmail' | 'naver' | 'daum' | 'icloud' | 'outlook';
  badge: string;
  domains: string[];
  guideTitle: string;
  guideSub: string;
  openLabel: string;
  openUrl: string;
  passwordName: string;
  /** 공백과 하이픈을 뺀 글자 수 */
  passwordLength: number;
  agentNote: string;
  agentSteps: string[];
  guides: Guide[];
};

const GRAY = '#8C8F96';
const naver = (name: string) => ({ name, bg: '#03C75A', color: '#FFFFFF' });
const kakao = (name: string) => ({ name, bg: '#FEE500', color: '#191919' });
const apple = { name: 'Apple 계정', bg: '#1C1C1E', color: '#FFFFFF' };
const tabs = (active: string, width: number, last: string): El[] => [
  { k: 'text', x: 14, y: 95, s: '기본', size: 10, color: GRAY },
  { k: 'text', x: 45, y: 95, s: active, size: 10, w: 700, underline: true },
  { k: 'text', x: 45 + width + 12, y: 95, s: last, size: 10, color: GRAY },
];

const gmail: Provider = {
  id: 'gmail', badge: 'Gmail', domains: ['gmail.com'],
  guideTitle: 'Gmail 앱 비밀번호 만드는 법', guideSub: '4단계, 1분이면 돼요. 옆으로 넘겨 보세요',
  openLabel: '앱 비밀번호 화면 바로 열기', openUrl: 'https://myaccount.google.com/apppasswords',
  passwordName: '앱 비밀번호', passwordLength: 16,
  agentNote: '로그인과 2단계 인증 확인은 직접 해요. 만든 16자리만 여기에 붙여넣으면 돼요',
  agentSteps: ['myaccount.google.com/security에서 2단계 인증이 켜져 있는지 확인해줘', 'myaccount.google.com/apppasswords에서 앱 이름에 IDly를 쓰고 만들기를 눌러줘', '나온 16자리를 나에게만 보여주고 다른 곳에는 저장하지 마'],
  guides: [
    {
      title: '구글 계정 들어가기', desc: 'myaccount.google.com에서 보안 탭을 눌러요. IMAP은 따로 켤 필요 없어요', url: 'myaccount.google.com', heading: '',
      els: [
        { k: 'text', x: 16, y: 43, s: 'Google 계정', size: 13, w: 700 },
        { k: 'text', x: 16, y: 73, s: '홈', size: 11, color: GRAY }, { k: 'text', x: 64, y: 73, s: '개인 정보', size: 11, color: GRAY },
        { k: 'text', x: 136, y: 73, s: '보안', size: 11, w: 700 }, { k: 'text', x: 186, y: 73, s: '공유', size: 11, color: GRAY },
        ...[112, 144, 176, 208].map((y): El => ({ k: 'block', x: 16, y, w: 208, h: 22 })),
        { k: 'focus', x: 124, y: 67, w: 46, h: 26 }, { k: 'tap', x: 157, y: 82 },
      ],
    },
    {
      title: '2단계 인증 켜기', desc: '이미 켜져 있으면 넘어가도 돼요. 안 켜져 있으면 휴대폰 번호로 켜요', url: 'myaccount.google.com/security', heading: '',
      els: [
        { k: 'text', x: 16, y: 43, s: '보안', size: 13, w: 700 },
        { k: 'text', x: 16, y: 69, s: 'Google에 로그인하는 방법', size: 10, color: GRAY },
        { k: 'row', y: 92, label: '비밀번호' }, { k: 'row', y: 130, label: '2단계 인증', on: true }, { k: 'row', y: 168, label: '복구 전화번호' },
        { k: 'focus', x: 10, y: 126, w: 220, h: 38 }, { k: 'tap', x: 198, y: 148 },
      ],
    },
    {
      title: '앱 비밀번호 찾기', desc: "위쪽 검색창에 '앱 비밀번호'라고 쳐서 들어가요", url: 'myaccount.google.com', heading: '',
      els: [
        { k: 'search', y: 46, label: '앱 비밀번호' }, { k: 'row', y: 92, label: '앱 비밀번호' },
        ...[138, 168, 198].map((y): El => ({ k: 'block', x: 16, y, w: 208, h: 20 })),
        { k: 'focus', x: 10, y: 42, w: 220, h: 38 }, { k: 'tap', x: 190, y: 98 },
      ],
    },
    {
      title: '16자리 복사하기', desc: '앱 이름에 IDly라고 쓰고 만들기를 누르면 16자리가 나와요. 띄어쓰기는 상관없어요', url: 'myaccount.google.com/apppasswords', heading: '',
      els: [
        { k: 'text', x: 16, y: 43, s: '앱 비밀번호', size: 13, w: 700 }, { k: 'row', y: 72, label: '앱 이름', right: 'IDly' },
        { k: 'popup', y: 118, title: '생성된 앱 비밀번호', code: 'abcd efgh ijkl mnop', note: '이 창을 닫으면 다시 볼 수 없어요' },
      ],
    },
  ],
};

const naverMail: Provider = {
  id: 'naver', badge: '네이버', domains: ['naver.com'],
  guideTitle: '네이버 메일 연결하는 법', guideSub: '3단계, 2분이면 돼요. 옆으로 넘겨 보세요',
  openLabel: '네이버 메일 설정 바로 열기', openUrl: 'https://mail.naver.com/v2/settings/smtp/imap',
  passwordName: '애플리케이션 비밀번호', passwordLength: 12,
  agentNote: '로그인과 2단계 인증 확인은 직접 해요. 만든 비밀번호만 여기에 붙여넣으면 돼요',
  agentSteps: ['네이버 메일 환경설정의 POP3/IMAP 설정에서 IMAP/SMTP를 사용함으로 저장해줘', '네이버 내정보 > 보안설정에서 2단계 인증이 켜져 있는지 확인해줘', '2단계 인증 관리에서 애플리케이션 비밀번호를 만들고 나에게만 보여줘'],
  guides: [
    {
      title: 'IMAP 사용함으로 저장', desc: '메일 환경설정의 POP3/IMAP 설정에서 IMAP/SMTP를 사용함으로 고르고 저장해요', url: 'mail.naver.com', brand: naver('NAVER 메일'), heading: '환경설정',
      els: [...tabs('POP3/IMAP 설정', 76, '스팸'), { k: 'radio', y: 124, label: 'IMAP/SMTP 사용', color: '#03C75A' }, { k: 'focus', x: 10, y: 120, w: 220, h: 38 }, { k: 'tap', x: 110, y: 138 }, { k: 'save', y: 168, bg: '#03C75A', color: '#FFFFFF' }],
    },
    {
      title: '2단계 인증 켜기', desc: '내정보의 보안설정에서 2단계 인증을 켜요. 로그인 비밀번호로는 연결이 안 될 수 있어요', url: 'nid.naver.com', brand: naver('NAVER 내정보'), heading: '보안설정',
      els: [{ k: 'row', y: 96, label: '비밀번호', right: '변경' }, { k: 'row', y: 134, label: '2단계 인증', on: true }, { k: 'row', y: 172, label: '로그인 차단', right: '설정' }, { k: 'focus', x: 10, y: 130, w: 220, h: 38 }, { k: 'tap', x: 198, y: 152 }],
    },
    {
      title: '비밀번호 만들기', desc: '2단계 인증 관리의 애플리케이션 비밀번호에서 종류를 기타로 두고 만든 뒤 복사해요', url: 'nid.naver.com', brand: naver('NAVER 내정보'), heading: '애플리케이션 비밀번호',
      els: [{ k: 'row', y: 96, label: '종류', right: '기타' }, { k: 'popup', y: 138, title: '생성된 비밀번호', code: 'AB12CD34EF56', note: '창을 닫으면 다시 볼 수 없어요' }],
    },
  ],
};

const daum: Provider = {
  id: 'daum', badge: '다음', domains: ['daum.net', 'hanmail.net', 'kakao.com'],
  guideTitle: '다음과 카카오 메일 연결하는 법', guideSub: '3단계예요. 두 메일 모두 방법이 같아요',
  openLabel: '메일 설정 바로 열기', openUrl: 'https://mail.daum.net/setting/POP3IMAP',
  passwordName: '카카오계정 앱 비밀번호', passwordLength: 16,
  agentNote: '로그인과 2단계 인증 확인은 직접 해요. 만든 비밀번호만 여기에 붙여넣으면 돼요',
  agentSteps: ['메일 환경설정의 IMAP/POP3에서 사용함으로 바꾸고 저장해줘', 'accounts.kakao.com의 계정 보안에서 2단계 인증이 켜져 있는지 확인해줘', '계정 보안에서 앱 비밀번호를 만들고 나에게만 보여줘'],
  guides: [
    {
      title: 'IMAP 사용하기', desc: '메일 환경설정의 IMAP/POP3에서 사용함으로 바꾸고 저장해요. 처음엔 꺼져 있어요', url: 'mail.daum.net', brand: kakao('Daum 메일'), heading: '환경설정',
      els: [...tabs('IMAP/POP3', 55, '필터'), { k: 'radio', y: 124, label: 'IMAP/SMTP 사용', color: '#FEE500' }, { k: 'focus', x: 10, y: 120, w: 220, h: 38 }, { k: 'tap', x: 110, y: 138 }, { k: 'save', y: 168, bg: '#FEE500', color: '#191919' }],
    },
    {
      title: '카카오계정 2단계 인증', desc: 'IMAP으로 연결하려면 카카오계정 2단계 인증이 꼭 필요해요', url: 'accounts.kakao.com', brand: kakao('kakao 계정'), heading: '계정 보안',
      els: [{ k: 'row', y: 96, label: '2단계 인증', on: true }, { k: 'row', y: 134, label: '로그인 기록', right: '보기' }, { k: 'focus', x: 10, y: 92, w: 220, h: 38 }, { k: 'tap', x: 198, y: 114 }],
    },
    {
      title: '앱 비밀번호 만들기', desc: '계정 보안에서 앱 비밀번호를 만들어 복사해요. 다시 볼 수 없으니 바로 붙여넣어요', url: 'accounts.kakao.com', brand: kakao('kakao 계정'), heading: '앱 비밀번호',
      els: [{ k: 'row', y: 96, label: '이름', right: 'IDly' }, { k: 'popup', y: 138, title: '발급된 앱 비밀번호', code: 'abcd1234efgh5678', note: '잃어버리면 새로 만들어요' }],
    },
  ],
};

const icloud: Provider = {
  id: 'icloud', badge: 'iCloud', domains: ['icloud.com', 'me.com', 'mac.com'],
  guideTitle: 'iCloud 메일 연결하는 법', guideSub: '2단계예요. 옆으로 넘겨 보세요',
  openLabel: 'Apple 계정 바로 열기', openUrl: 'https://account.apple.com',
  passwordName: '앱 암호', passwordLength: 16,
  agentNote: '로그인과 2단계 인증 확인은 직접 해요. 만든 암호만 여기에 붙여넣으면 돼요',
  agentSteps: ['account.apple.com의 로그인 및 보안에서 앱 암호를 열어줘', '이름에 IDly를 쓰고 앱 암호를 만들어줘', '나온 암호를 나에게만 보여주고 다른 곳에는 저장하지 마'],
  guides: [
    {
      title: '앱 암호 열기', desc: 'Apple 계정의 로그인 및 보안에서 앱 암호를 눌러요', url: 'account.apple.com', brand: apple, heading: '로그인 및 보안',
      els: [{ k: 'row', y: 96, label: '이메일 및 전화번호' }, { k: 'row', y: 134, label: '비밀번호' }, { k: 'row', y: 172, label: '앱 암호' }, { k: 'focus', x: 10, y: 168, w: 220, h: 38 }, { k: 'tap', x: 190, y: 176 }],
    },
    {
      title: '앱 암호 만들기', desc: '이름에 IDly라고 쓰고 만든 암호를 복사해요', url: 'account.apple.com', brand: apple, heading: '앱 암호',
      els: [{ k: 'row', y: 96, label: '이름', right: 'IDly' }, { k: 'popup', y: 138, title: '생성된 앱 암호', code: 'abcd-efgh-ijkl-mnop', note: 'Apple 계정 암호가 아니에요' }],
    },
  ],
};

const outlook: Provider = {
  id: 'outlook', badge: 'Outlook', domains: ['outlook.com', 'outlook.kr', 'hotmail.com', 'live.com', 'live.co.kr', 'msn.com'],
  guideTitle: '', guideSub: '', openLabel: '', openUrl: '', passwordName: '', passwordLength: 0, agentNote: '', agentSteps: [], guides: [],
};

export const providers = [gmail, naverMail, daum, icloud, outlook];

/** 주소를 보고 어느 메일인지 알아낸다. 아직 다 적지 않았으면 null */
export function detectProvider(email: string): Provider | 'unknown' | null {
  const m = /^[^\s@]+@([^\s@]+\.[^\s@]{2,})$/.exec(email.trim().toLowerCase());
  if (!m) return null;
  const found = providers.find((p) => p.domains.includes(m[1]));
  if (found) return found;
  // gmail.co처럼 아직 적고 있는 주소는 기다린다
  return providers.some((p) => p.domains.some((d) => d.startsWith(m[1]))) ? null : 'unknown';
}
