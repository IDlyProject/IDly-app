import { josa, won } from '@/lib/format';

import { idleAccounts, isServiceId, serviceById, type ServiceId } from './services';
import type { StoreItem } from './store';

export type Sub = {
  id: string;
  name: string;
  plan: string | null;
  /** null이면 금액 모름 */
  price: number | null;
  day: number | null;
  /** 연간 결제일 때 결제되는 달 */
  month?: number;
  /** 이미 절약 조치를 끝낸 구독 */
  optimized?: boolean;
};

export type TaskKind = 'cancel' | 'change' | 'card' | 'delete' | 'custom' | 'mail';

export type Task = {
  id: string;
  kind: TaskKind;
  serviceId: string | null;
  title: string;
  benefit: string;
  saving: number;
  /** 계정 탈퇴, 카드 삭제가 적용되는 계정 */
  targets?: ServiceId[];
  intro: string;
  steps: string[];
};

export type Suggestion = { task: Task; headline: string; logos: ServiceId[]; bg: string };

const ASK = '비밀번호나 본인 인증이 필요하면 멈추고 나에게 물어봐';

/** 고른 구독으로 만들 수 있는 절약 제안. 임시 규칙이며 백엔드 분석 결과로 교체한다 */
export function suggestionFor(sub: Sub, subs: Sub[]): Suggestion | null {
  if (sub.price == null || sub.optimized) return null;
  const make = (
    saving: number,
    task: Pick<Task, 'kind' | 'title' | 'intro' | 'steps'>,
    look: Omit<Suggestion, 'task'>,
  ): Suggestion => ({
    ...look,
    task: { ...task, id: `save-${sub.id}`, serviceId: sub.id, saving, benefit: `매달 ${won(saving)} 아껴요` },
  });

  switch (sub.id) {
    case 'netflix': {
      if (subs.some((x) => x.id === 'naverplus')) {
        return make(
          sub.price,
          {
            kind: 'cancel',
            title: '넷플릭스 해지',
            intro: `넷플릭스${sub.plan ? ` ${sub.plan}` : ''} 멤버십을 해지해줘.`,
            steps: ['netflix.com에 로그인해서 계정 > 멤버십 해지로 가줘', ASK, '해지 완료 화면이 나오면 마지막 이용일을 알려줘'],
          },
          { headline: '넷플릭스는\n네이버플러스로', logos: ['netflix', 'naverplus'], bg: '#FFF1E8' },
        );
      }
      const ad = serviceById.netflix.plans[0].price;
      if (sub.price <= ad) return null;
      return make(
        sub.price - ad,
        {
          kind: 'change',
          title: '넷플릭스 광고형으로 바꾸기',
          intro: '넷플릭스 요금제를 광고형으로 바꿔줘.',
          steps: ['netflix.com에 로그인해서 계정 > 멤버십 변경으로 가줘', ASK, '바뀐 요금과 적용되는 날짜를 알려줘'],
        },
        { headline: '넷플릭스는\n광고형 요금제로', logos: ['netflix'], bg: '#FFF1E8' },
      );
    }
    case 'youtube':
      return make(
        Math.min(5000, sub.price),
        {
          kind: 'change',
          title: '유튜브 결제 카드 바꾸기',
          intro: '유튜브 프리미엄 결제 카드를 구독 할인 카드로 바꿔줘.',
          steps: ['youtube.com에 로그인해서 구매 항목 및 멤버십으로 가줘', ASK, '결제 카드가 바뀌면 다음 결제일을 알려줘'],
        },
        { headline: '유튜브는\n제휴 카드로', logos: ['youtube'], bg: '#EAF0FB' },
      );
    case 'spotify':
      return make(
        Math.min(2990, sub.price),
        {
          kind: 'change',
          title: '스포티파이 듀오로 바꾸기',
          intro: '스포티파이 요금제를 듀오로 바꿔줘.',
          steps: ['spotify.com에 로그인해서 요금제 변경으로 가줘', ASK, '같이 쓸 사람을 초대할 링크를 알려줘'],
        },
        { headline: '스포티파이는\n듀오 요금제로', logos: ['spotify'], bg: '#EAF6EE' },
      );
    case 'disney':
      return make(
        sub.price - Math.round((sub.price * 10) / 12),
        {
          kind: 'change',
          title: '디즈니플러스 연간 결제로 변경',
          intro: '디즈니플러스를 연간 결제로 바꿔줘.',
          steps: ['disneyplus.com에 로그인해서 계정 > 구독으로 가줘', ASK, '결제하기 전에 연간 금액을 나에게 확인받아줘'],
        },
        { headline: '디즈니+는\n연간 결제로', logos: ['disney'], bg: '#ECEBFA' },
      );
    default:
      return null;
  }
}

const ORDER = ['netflix', 'youtube', 'spotify', 'disney'];

export const suggestionsOf = (subs: Sub[]) =>
  ORDER.flatMap((id) => {
    const sub = subs.find((x) => x.id === id);
    const s = sub && suggestionFor(sub, subs);
    return s ? [s] : [];
  });

export const totalOf = (subs: Sub[]) => subs.reduce((a, x) => a + (x.price ?? 0), 0);
export const savingOf = (subs: Sub[]) => suggestionsOf(subs).reduce((a, x) => a + x.task.saving, 0);

/** 지금 구독하지 않고, 아직 정리하지 않은 계정 */
export const idleOf = (subs: Sub[], cleared: string[], cardsRemoved: string[]) =>
  idleAccounts
    .filter((a) => !cleared.includes(a.id) && !subs.some((x) => x.id === a.id))
    .map((a) => (cardsRemoved.includes(a.id) ? { ...a, hasCard: false, note: '등록된 카드를 지웠어요' } : a));

export function cancelTask(sub: Sub): Task {
  const site = isServiceId(sub.id) ? serviceById[sub.id].site : `${sub.name} 사이트`;
  return {
    id: `cancel-${sub.id}`,
    kind: 'cancel',
    serviceId: sub.id,
    title: `${sub.name} 해지`,
    saving: sub.price ?? 0,
    benefit: sub.price ? `매달 ${won(sub.price)} 아껴요` : '안 쓰는 구독 정리',
    intro: `${sub.name} 구독을 해지해줘.`,
    steps: [`${site}에 로그인해서 구독 관리로 가줘`, ASK, '해지 완료 화면이 나오면 마지막 이용일을 알려줘'],
  };
}

export function removeCardTask(id: ServiceId): Task {
  const { name, site } = serviceById[id];
  return {
    id: `card-${id}`,
    kind: 'card',
    serviceId: id,
    title: `${name} 등록 카드 지우기`,
    saving: 0,
    targets: [id],
    benefit: '원치 않는 결제 막기',
    intro: `${name}에 등록된 결제 카드를 지워줘.`,
    steps: [`${site}에 로그인해서 결제 수단 관리로 가줘`, ASK, '카드를 지운 뒤 남은 결제 수단이 있는지 알려줘'],
  };
}

export function deleteTask(ids: ServiceId[]): Task {
  const many = ids.length > 1;
  const names = ids.map((id) => serviceById[id].name).join(', ');
  return {
    id: many ? `delete-${ids.join('-')}` : `delete-${ids[0]}`,
    kind: 'delete',
    serviceId: many ? null : ids[0],
    targets: ids,
    saving: 0,
    title: many ? `안 쓰는 계정 ${ids.length}개 탈퇴` : `${names} 탈퇴`,
    benefit: '안 쓰는 계정 정리',
    intro: `${names} 계정을 탈퇴해줘.`,
    steps: [`${ids.map((id) => serviceById[id].site).join(', ')}에 로그인해서 회원 탈퇴로 가줘`, ASK, '남은 포인트나 이용권이 있으면 탈퇴하기 전에 알려줘'],
  };
}

export function customTask(text: string): Task {
  return {
    id: `custom-${text}`,
    kind: 'custom',
    serviceId: null,
    title: text,
    saving: 0,
    benefit: '직접 맡긴 일',
    intro: text,
    steps: ['필요한 사이트에 로그인해서 처리해줘', ASK, '결제나 해지를 확정하기 전에 나에게 확인받아줘'],
  };
}

export function storeTask(item: StoreItem): Task {
  return {
    id: `store-${item.id}`,
    kind: 'custom',
    serviceId: item.logos[0],
    title: item.task,
    saving: 0,
    benefit: item.title,
    intro: `${josa(item.task, '을', '를')} 도와줘.`,
    steps: [item.steps[0], ASK, item.steps[1]],
  };
}

export function mailTask(provider: string, passwordName: string, steps: string[]): Task {
  return {
    id: 'mail-password',
    kind: 'mail',
    serviceId: null,
    title: `${passwordName} 만들기`,
    saving: 0,
    benefit: '',
    intro: `${provider}에서 ${josa(passwordName, '을', '를')} 새로 만들어줘. 이름은 IDly로 해줘.`,
    steps: [...steps, '로그인과 2단계 인증이 필요하면 멈추고 나에게 물어봐'],
  };
}

export function buildPrompt(task: Task, code: string) {
  const lines = task.steps.map((s, i) => `${i + 1}. ${s}`).join('\n');
  const closingNo = task.steps.length + 1;
  const ending =
    task.kind === 'mail'
      ? '"아이들리 앱으로 돌아가서 만든 비밀번호를 붙여넣어 주세요"'
      : `"아이들리 앱으로 돌아가서 결과를 알려주세요\nidly.app/r/${code}"`;
  const body = `${task.intro}\n\n${lines}\n`;
  const closing = `${closingNo}. 모든 작업이 끝나면 마지막에 꼭 이렇게 말해줘:\n${ending}`;
  return { body, closing, closingNo, text: body + closing };
}
