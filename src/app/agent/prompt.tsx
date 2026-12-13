import * as Clipboard from 'expo-clipboard';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { Btn, Footer, LargeTitle, Logo, NavBar, NumberDot, TextBtn, Txt } from '@/components/ui';
import { agentById, agents, PARTNER_COUNT, type Agent } from '@/data/agents';
import { codeOf, useApp } from '@/data/app';
import { buildPrompt } from '@/data/tasks';
import { josa } from '@/lib/format';
import { c, GUTTER } from '@/theme';

function Partner({ agent, on, onPress }: { agent: Agent; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={agent.name} accessibilityState={{ checked: on }} onPress={onPress} style={{ width: '25%', alignItems: 'center', paddingVertical: 4 }}>
      <View>
        <View style={on && { margin: -3, padding: 0, borderWidth: 3, borderColor: c.orange, borderRadius: 16 }}>
          {agent.logo ? (
            <Logo source={agent.logo} name={agent.name} size={52} radius={13} style={!on && { boxShadow: '0 0 0 1px rgba(60,60,67,0.08)' }} />
          ) : (
            <View style={{ width: 52, height: 52, borderRadius: 13, backgroundColor: c.track, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="plus" size={18} color={c.gray} />
            </View>
          )}
        </View>
        {on && (
          <View style={{ position: 'absolute', top: -8, right: -10, width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: c.white, backgroundColor: c.orange, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="check" color={c.white} />
          </View>
        )}
        {agent.korean && (
          <View style={{ position: 'absolute', bottom: -3, right: -6, borderRadius: 5, backgroundColor: c.white, paddingHorizontal: 4, paddingVertical: 1, boxShadow: '0 0 0 0.5px rgba(60,60,67,0.3)' }}>
            <Txt size={9} w={700} color={c.ink2}>국내</Txt>
          </View>
        )}
      </View>
      <Txt size={12} w={on ? 700 : 500} lh={1.2} color={on ? c.orangeText : c.black} style={{ marginTop: 8 }}>{agent.name}</Txt>
    </Pressable>
  );
}

/** 08-2 프롬프트 복사 */
export default function Prompt() {
  const { current, agent: saved, subs, setAgent, beginTask } = useApp();
  // 쓰던 에이전트, 없으면 구독 중인 에이전트, 그것도 없으면 ChatGPT
  const [picked, setPicked] = useState(() => agentById[saved ?? agents.find((a) => subs.some((s) => s.id === a.subscription))?.id ?? 'chatgpt']);
  const [copied, setCopied] = useState(false);
  const [about, setAbout] = useState(false);

  if (!current) return <Redirect href="/tasks" />;

  const prompt = buildPrompt(current, codeOf(current));
  const isMail = current.kind === 'mail';

  const copy = async () => {
    await Clipboard.setStringAsync(prompt.text);
    setAgent(picked.id);
    beginTask(current, picked.id);
    setCopied(true);
  };
  const leave = () => (isMail ? router.back() : router.dismissTo('/tasks'));
  const copyAndOpen = async () => {
    await copy();
    if (picked.url) Linking.openURL(picked.url).catch(() => {});
    leave();
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.white }}>
      <NavBar onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 12, paddingHorizontal: GUTTER, paddingBottom: 200 }}>
        <LargeTitle size={28}>{'에이전트에게\n이 프롬프트를 붙여넣어요'}</LargeTitle>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 20, marginBottom: 10 }}>
          <Txt size={13} w={500} color={c.gray}>에이전트 파트너 {PARTNER_COUNT}</Txt>
          <TextBtn label="파트너가 뭐예요?" w={500} onPress={() => setAbout(true)} />
        </View>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 4 }}>
          {agents.map((a) => <Partner key={a.id} agent={a} on={a.id === picked.id} onPress={() => setPicked(a)} />)}
        </View>

        <View style={{ gap: 8, marginTop: 18 }}>
          {['프롬프트를 복사해요', `${picked.target}에 붙여넣어요`, isMail ? '만든 비밀번호를 아이들리에 붙여넣어요' : '끝나면 에이전트가 아이들리로 돌려보내드려요'].map((s, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <NumberDot n={i + 1} color={c.ink} />
              <Txt style={{ flex: 1 }}>{s}</Txt>
            </View>
          ))}
        </View>

        <View style={{ marginTop: 28, borderRadius: 16, backgroundColor: c.card, paddingTop: 16, paddingHorizontal: 18, paddingBottom: 18, gap: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Txt size={13} w={700} color={c.gray}>프롬프트</Txt>
            <Pressable accessibilityRole="button" onPress={copy} hitSlop={12} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Icon name={copied ? 'check' : 'copy'} />
              <Txt size={13} w={700} color={c.orange}>{copied ? '복사했어요' : '복사'}</Txt>
            </Pressable>
          </View>
          <Txt lh={1.53} color={c.ink} selectable>
            {prompt.body}
            <Txt lh={1.53} w={500} color={c.orangeText}>{prompt.closing}</Txt>
          </Txt>
        </View>
        <Txt size={13} color={c.gray} style={{ marginTop: 10 }}>
          {isMail
            ? '만든 비밀번호는 아이들리에만 붙여넣어 주세요. 분석이 끝나면 저장하지 않아요'
            : `${prompt.closingNo}번은 꼭 남겨 주세요. 그래야 아이들리가 결과를 받아 정리할 수 있어요`}
        </Txt>
      </ScrollView>

      <Footer>
        {picked.url ? (
          <>
            <Btn label={`복사하고 ${picked.name} 열기`} onPress={copyAndOpen} />
            {copied ? <Btn kind="gray" label="복사했어요, 돌아가기" onPress={leave} /> : <Btn kind="gray" label="프롬프트만 복사" onPress={copy} />}
          </>
        ) : copied ? (
          <Btn label="복사했어요, 돌아가기" onPress={leave} />
        ) : (
          <Btn label="프롬프트 복사하기" onPress={copy} />
        )}
      </Footer>

      <Sheet open={about} onClose={() => setAbout(false)}>
        <Txt size={22} w={700}>에이전트 파트너</Txt>
        <Txt color={c.ink2} lh={1.5} style={{ marginTop: 8, marginBottom: 24 }}>
          아이들리가 만든 프롬프트를 받아 웹사이트를 대신 조작할 수 있는 AI 에이전트예요. 목록에 없는 에이전트를 쓴다면 {josa('기타', '을', '를')} 골라 프롬프트만 복사해도 돼요.
        </Txt>
        <Btn label="확인" onPress={() => setAbout(false)} />
      </Sheet>
    </View>
  );
}
