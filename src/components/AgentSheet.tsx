import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { agents } from '@/data/agents';
import { useApp } from '@/data/app';
import { logoOf } from '@/data/services';
import type { Task } from '@/data/tasks';
import { josa } from '@/lib/format';
import { c } from '@/theme';

import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { Logo, Txt } from './ui';

/** 일을 맡긴다. 쓰는 에이전트를 이미 알고 있으면 다시 묻지 않고 프롬프트로 간다 */
export function requestTask(task: Task) {
  const known = useApp.getState().agent;
  useApp.getState().setCurrent(task, !known);
  if (known) router.push('/agent/prompt');
}

function Option({ title, desc, badge, onPress }: { title: string; desc: string; badge?: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 16, backgroundColor: c.card, opacity: pressed ? 0.6 : 1 })}
    >
      <View style={{ flex: 1, gap: 3 }}>
        <Txt size={17} w={700}>{title}</Txt>
        <Txt size={13} color={c.gray}>{desc}</Txt>
        {badge && (
          <View style={{ alignSelf: 'flex-start', marginTop: 3, borderRadius: 8, backgroundColor: c.orange12, paddingHorizontal: 8, paddingVertical: 3 }}>
            <Txt size={12} w={700} color={c.orangeText}>{badge}</Txt>
          </View>
        )}
      </View>
      <Icon name="chevron" color={c.gray4} />
    </Pressable>
  );
}

export function AgentSheet() {
  const { current, askAgent, subs, setCurrent } = useApp();
  const owned = agents.find((a) => subs.some((s) => s.id === a.subscription));
  const ownedSub = subs.find((s) => s.id === owned?.subscription);

  const go = (path: '/agent/prompt' | '/agent/plans') => {
    setCurrent(current);
    router.push(path);
  };

  return (
    <Sheet open={askAgent && !!current} onClose={() => setCurrent(null)}>
      {current && (
        <>
          {current.serviceId && <Logo source={logoOf(current.serviceId)} name={current.title} size={48} style={{ marginBottom: 14 }} />}
          <Txt size={22} w={700} style={{ paddingRight: current.serviceId ? 0 : 36 }}>
            {current.kind === 'custom' && !current.serviceId ? '이 일을 맡겨볼까요?' : `${josa(current.title, '을', '를')} 맡겨볼까요?`}
          </Txt>
          <Txt color={c.gray} style={{ marginTop: 4 }}>쓰고 있는 AI 에이전트가 있나요?</Txt>
          <View style={{ gap: 12, marginTop: 24, marginBottom: 20 }}>
            <Option
              title="네, 있어요"
              desc="ChatGPT, Claude, Gemini 같은 에이전트에 붙여넣을 프롬프트를 만들어드려요"
              badge={ownedSub && `내 구독에 ${josa([ownedSub.name, ownedSub.plan].filter(Boolean).join(' '), '이', '가')} 있어요`}
              onPress={() => go('/agent/prompt')}
            />
            <Option title="아니요, 없어요" desc="나에게 맞는 에이전트를 가장 싸게 시작하는 방법을 알려드려요" onPress={() => go('/agent/plans')} />
          </View>
          <Txt size={12} color={c.gray3} center>아이들리는 계정에 직접 로그인하지 않아요</Txt>
        </>
      )}
    </Sheet>
  );
}
