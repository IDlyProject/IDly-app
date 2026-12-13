import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';

import { Btn, Cell, Footer, Group, LargeTitle, Logo, NavBar, Txt } from '@/components/ui';
import { agentById, agentPlans, agents, type Agent } from '@/data/agents';
import { useApp } from '@/data/app';
import { c, GUTTER } from '@/theme';

const open = (url: string) => Linking.openURL(url).catch(() => {});

function Partners({ title, items }: { title: string; items: Agent[] }) {
  return (
    <View style={{ marginTop: 28, gap: 8 }}>
      <Txt size={13} color={c.gray} style={{ marginLeft: 16 }}>{title}</Txt>
      <Group>
        {items.map((a, i) => <Cell key={a.id} first={i === 0} source={a.logo} name={a.name} sub={a.desc} onPress={() => open(a.url!)} />)}
      </Group>
    </View>
  );
}

/** 08-3 에이전트 추천 */
export default function Plans() {
  const { current, setAgent } = useApp();
  const [picked, setPicked] = useState(agentPlans[0]);
  const partners = agents.filter((a) => a.desc);

  const start = () => {
    setAgent(picked.agent);
    open(picked.url);
    // 가입하고 돌아오면 바로 프롬프트를 붙여넣을 수 있게 한다
    if (current) router.replace('/agent/prompt');
    else router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.white }}>
      <NavBar onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 12, paddingHorizontal: GUTTER, paddingBottom: 200 }}>
        <LargeTitle size={28}>{'에이전트가 있으면\n이런 일을 다 맡길 수 있어요'}</LargeTitle>
        <Txt color={c.gray} style={{ marginTop: 12 }}>해지, 요금제 변경, 카드 바꾸기까지 말 한마디면 끝나요</Txt>

        <View accessibilityRole="radiogroup" style={{ gap: 12, marginTop: 27 }}>
          {agentPlans.map((p) => {
            const on = p === picked;
            return (
              <Pressable
                key={p.agent} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setPicked(p)}
                style={{ borderRadius: 18, borderWidth: 1.5, borderColor: on ? c.orange : c.card, backgroundColor: on ? '#FFF6F1' : c.card, padding: 18, gap: 10 }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Logo source={agentById[p.agent].logo} name={p.name} size={44} />
                  <View style={{ flex: 1 }}>
                    <Txt size={17} w={700}>{p.name}</Txt>
                    <Txt size={14} w={500} color={on ? c.orange : c.ink2}>{p.price}</Txt>
                  </View>
                  {p.best && (
                    <View style={{ borderRadius: 8, backgroundColor: c.orange, paddingHorizontal: 8, paddingVertical: 4 }}>
                      <Txt size={12} w={700} color={c.white}>아이들리 추천</Txt>
                    </View>
                  )}
                </View>
                <Txt size={14} color={c.ink2}>{p.desc}</Txt>
              </Pressable>
            );
          })}
        </View>
        <Txt size={13} color={c.gray} style={{ marginTop: 16 }}>에이전트도 구독이에요. 아이들리가 가장 싸게 시작하는 방법을 계속 찾아드려요</Txt>

        <Partners title="국내 파트너" items={partners.filter((a) => a.korean)} />
        <Partners title="해외 파트너" items={partners.filter((a) => !a.korean)} />
      </ScrollView>
      <Footer>
        <Btn label={`${picked.name} 시작하기`} onPress={start} />
        <Btn kind="gray" label="다음에 할게요" onPress={() => router.back()} />
      </Footer>
    </View>
  );
}
