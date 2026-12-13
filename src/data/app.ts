import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { AgentId } from './agents';
import { isServiceId, mailFindings, serviceById } from './services';
import type { Sub, Task } from './tasks';

export type StartedTask = { task: Task; code: string; agent: AgentId; status: 'doing' | 'done'; at: number };
export type Auth = 'kakao' | 'apple' | 'guest';

const SCAN_TOTAL = 1284;
export const REVIEW_REWARD = 500;

const initial = {
  subs: [] as Sub[],
  onboarded: false,
  auth: null as Auth | null,
  agent: null as AgentId | null,
  started: [] as StartedTask[],
  cleared: [] as string[],
  cardsRemoved: [] as string[],
  reviewed: [] as string[],
  points: 0,
  mailConnected: false,
  /** 지금 맡기려는 일. 저장하지 않는다 */
  current: null as Task | null,
  /** 쓰는 에이전트가 있는지 묻는 시트 */
  askAgent: false,
  scan: { status: 'idle' as 'idle' | 'running' | 'done', read: 0, total: SCAN_TOTAL },
};

type State = typeof initial;

type Actions = {
  toggleService: (id: string) => void;
  addCustom: (name: string) => void;
  updateSub: (id: string, patch: Partial<Sub>) => void;
  removeSub: (id: string) => void;
  clearSubs: () => void;
  finishOnboarding: (auth: Auth) => void;
  setAgent: (id: AgentId) => void;
  setCurrent: (task: Task | null, askAgent?: boolean) => void;
  beginTask: (task: Task, agent: AgentId) => void;
  completeTask: (code: string) => StartedTask | undefined;
  dropTask: (code: string) => void;
  addReview: (id: string) => void;
  startScan: () => void;
  addFindings: (ids: string[]) => void;
  reset: () => void;
};

/** 에이전트가 돌려보낼 때 쓰는 결과 코드. 같은 일이면 늘 같은 값이 나온다 */
export function codeOf(task: Task) {
  let h = 0;
  for (const ch of task.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `ID${h.toString(36).toUpperCase().slice(-5).padStart(5, '0')}`;
}

let scanTimer: ReturnType<typeof setInterval> | undefined;

export const useApp = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initial,

      toggleService: (id) =>
        set(({ subs }) => {
          if (subs.some((x) => x.id === id)) return { subs: subs.filter((x) => x.id !== id) };
          if (!isServiceId(id)) return {};
          const s = serviceById[id];
          const plan = s.plans[s.defaultPlan];
          return { subs: [...subs, { id, name: s.name, plan: plan.name, price: plan.price, day: s.day }] };
        }),
      addCustom: (name) =>
        set(({ subs }) =>
          subs.some((x) => x.name === name)
            ? {}
            : { subs: [...subs, { id: `custom:${name}`, name, plan: null, price: null, day: null }] },
        ),
      updateSub: (id, patch) => set(({ subs }) => ({ subs: subs.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      removeSub: (id) => set(({ subs }) => ({ subs: subs.filter((x) => x.id !== id) })),
      clearSubs: () => set({ subs: [] }),
      finishOnboarding: (auth) => set({ auth, onboarded: true }),
      setAgent: (agent) => set({ agent }),
      setCurrent: (current, askAgent = false) => set({ current, askAgent }),

      beginTask: (task, agent) => {
        // 앱 비밀번호 만들기는 결과를 바로 입력칸에 붙여넣으므로 할 일로 남기지 않는다
        if (task.kind === 'mail') return;
        const code = codeOf(task);
        set(({ started }) => ({
          started: [{ task, code, agent, status: 'doing', at: Date.now() }, ...started.filter((x) => x.code !== code)],
        }));
      },
      completeTask: (code) => {
        const found = get().started.find((x) => x.code === code);
        if (!found || found.status === 'done') return found;
        const { task } = found;
        const done: StartedTask = { ...found, status: 'done', at: Date.now() };
        const targets = task.targets ?? [];
        set((s) => ({
          started: s.started.map((x) => (x.code === code ? done : x)),
          subs:
            task.kind === 'cancel'
              ? s.subs.filter((x) => x.id !== task.serviceId)
              : task.kind === 'change'
                ? s.subs.map((x) =>
                    x.id === task.serviceId && x.price != null
                      ? { ...x, price: x.price - task.saving, optimized: true }
                      : x,
                  )
                : s.subs,
          cleared: task.kind === 'delete' ? [...s.cleared, ...targets] : s.cleared,
          cardsRemoved: task.kind === 'card' ? [...s.cardsRemoved, ...targets] : s.cardsRemoved,
        }));
        return done;
      },
      dropTask: (code) => set(({ started }) => ({ started: started.filter((x) => x.code !== code) })),
      addReview: (id) =>
        set(({ reviewed, points }) =>
          reviewed.includes(id) ? {} : { reviewed: [...reviewed, id], points: points + REVIEW_REWARD },
        ),

      // 백엔드를 붙이기 전까지 진행 상황만 흉내 낸다
      startScan: () => {
        clearInterval(scanTimer);
        set({ scan: { status: 'running', read: 0, total: SCAN_TOTAL } });
        scanTimer = setInterval(() => {
          const read = Math.min(SCAN_TOTAL, get().scan.read + 29);
          const finished = read === SCAN_TOTAL;
          if (finished) clearInterval(scanTimer);
          set({
            scan: { status: finished ? 'done' : 'running', read, total: SCAN_TOTAL },
            mailConnected: finished || get().mailConnected,
          });
        }, 150);
      },
      addFindings: (ids) =>
        set(({ subs }) => ({
          subs: [
            ...subs,
            ...mailFindings
              .filter((f) => ids.includes(f.id) && !subs.some((x) => x.id === f.id))
              .map(({ note, ...found }) => found),
          ],
          scan: initial.scan,
        })),

      reset: () => {
        clearInterval(scanTimer);
        set(initial);
      },
    }),
    {
      name: 'idly',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ current, askAgent, scan, ...rest }) => rest,
    },
  ),
);
