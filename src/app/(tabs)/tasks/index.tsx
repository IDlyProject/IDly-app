import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { requestTask } from '@/components/AgentSheet';
import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { useKeyboardOpen, useTabBarSpace } from '@/components/TabBar';
import { Btn, LargeTitle, Logo, PillBtn, SectionTitle, TextBtn, Txt } from '@/components/ui';
import { agentById } from '@/data/agents';
import { useApp, type StartedTask } from '@/data/app';
import { logoOf } from '@/data/services';
import { customTask, idleOf, removeCardTask, suggestionsOf, type Task } from '@/data/tasks';
import { josa, monthDay } from '@/lib/format';
import { c, font, GUTTER } from '@/theme';

const examples = ['쿠팡 와우 결제 카드 바꿔줘', '챗GPT 영수증 모아줘', '왓챠 탈퇴해줘', '디즈니+ 요금제 내려줘'];

const agentName = (x: StartedTask) => (x.agent === 'etc' ? '에이전트' : agentById[x.agent].name);

function Row({ task, sub, subColor = c.gray, right, onPress, first }: {
  task: Task; sub: string; subColor?: string; right: React.ReactNode; onPress?: () => void; first: boolean;
}) {
  const body = (
    <>
      {!first && <View style={{ marginLeft: 52, height: StyleSheet.hairlineWidth, backgroundColor: c.separator }} />}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
        <Logo source={logoOf(task.serviceId ?? (task.targets ?? [])[0])} name={task.title} size={40} />
        <View style={{ flex: 1, gap: 1 }}>
          <Txt size={16} w={500}>{task.title}</Txt>
          <Txt size={13} color={subColor}>{sub}</Txt>
        </View>
        {right}
      </View>
    </>
  );
  // 안에 버튼이 있는 줄은 줄 자체를 누를 수 없다
  if (!onPress) return <View>{body}</View>;
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>{body}</Pressable>;
}

const Section = ({ title, count, children }: { title: string; count: number; children: React.ReactNode }) =>
  count === 0 ? null : (
    <View style={{ marginTop: 32 }}>
      <SectionTitle count={count}>{title}</SectionTitle>
      <View style={{ marginTop: 10 }}>{children}</View>
    </View>
  );

/** 08 맡기기 */
export default function Tasks() {
  const { top } = useSafeAreaInsets();
  const space = useTabBarSpace();
  const keyboard = useKeyboardOpen();
  const { subs, cleared, cardsRemoved, started, reviewed, completeTask, dropTask, setCurrent } = useApp();
  const [text, setText] = useState('');
  const [asking, setAsking] = useState<StartedTask | null>(null);

  const recommended = [
    ...suggestionsOf(subs).map((s) => s.task),
    ...idleOf(subs, cleared, cardsRemoved).filter((a) => a.hasCard).map((a) => removeCardTask(a.id)),
  ].filter((t) => !started.some((x) => x.task.id === t.id && x.status === 'doing'));
  const doing = started.filter((x) => x.status === 'doing');
  const done = started.filter((x) => x.status === 'done');

  const submit = () => {
    const t = text.trim();
    if (!t) return;
    setText('');
    requestTask(customTask(t));
  };

  const finish = (x: StartedTask) => {
    setAsking(null);
    completeTask(x.code);
    if (x.task.serviceId && !reviewed.includes(x.task.serviceId)) router.push({ pathname: '/tasks/review', params: { code: x.code } });
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: top + 42, paddingBottom: space + 160, paddingHorizontal: GUTTER }}>
        <LargeTitle>맡기기</LargeTitle>
        <Txt color={c.gray} style={{ marginTop: 6 }}>귀찮은 해지와 변경은 AI 에이전트에게 맡겨요</Txt>

        <Section title="추천 할 일" count={recommended.length}>
          {recommended.map((t, i) => (
            <Row key={t.id} first={i === 0} task={t} sub={t.benefit} subColor={c.orange} right={<PillBtn label="맡기기" a11y={`${t.title} 맡기기`} onPress={() => requestTask(t)} />} />
          ))}
        </Section>

        <Section title="진행 중" count={doing.length}>
          {doing.map((x, i) => (
            <Row
              key={x.code} first={i === 0} task={x.task} onPress={() => setAsking(x)}
              sub={`${agentName(x)}에 맡김, 끝나면 눌러서 알려 주세요`}
              right={
                <View style={{ borderRadius: 12, backgroundColor: 'rgba(10,132,255,0.10)', paddingHorizontal: 10, paddingVertical: 5 }}>
                  <Txt size={12} w={700} color="#0A6CD6">작업 중</Txt>
                </View>
              }
            />
          ))}
        </Section>

        <Section title="완료" count={done.length}>
          {done.map((x, i) => {
            const canReview = !!x.task.serviceId && !reviewed.includes(x.task.serviceId);
            return (
              <Row
                key={x.code} first={i === 0} task={x.task}
                sub={`${monthDay(new Date(x.at))}, ${josa(agentName(x), '이', '가')} 처리`}
                right={canReview
                  ? <PillBtn label="후기 쓰기" a11y={`${x.task.title} 후기 쓰기`} onPress={() => router.push({ pathname: '/tasks/review', params: { code: x.code } })} />
                  : <Icon name="done" />}
              />
            );
          })}
        </Section>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 28, borderRadius: 14, backgroundColor: c.card, paddingVertical: 12, paddingHorizontal: 14 }}>
          <Icon name="info" color={c.gray} />
          <Txt size={13} color={c.ink2} style={{ flex: 1 }}>
            아이들리는 직접 로그인하지 않아요. 쓰고 있는 에이전트에게 줄 프롬프트를 만들어드리고, 결과만 받아 정리해요
          </Txt>
        </View>
      </ScrollView>

      <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        <LinearGradient pointerEvents="none" colors={['rgba(255,255,255,0)', '#FFFFFF']} style={{ height: 36 }} />
        <View style={{ backgroundColor: c.white, gap: 10, paddingBottom: keyboard ? 12 : space + 12 }}>
          <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
            {examples.map((e) => (
              <Pressable
                key={e} accessibilityRole="button" onPress={() => setText(e)}
                style={({ pressed }) => ({ borderRadius: 17, borderWidth: 1, borderColor: c.hairline, backgroundColor: c.white, paddingHorizontal: 12, paddingVertical: 7, opacity: pressed ? 0.6 : 1 })}
              >
                <Txt size={13} w={500} color={c.ink2}>{e}</Txt>
              </Pressable>
            ))}
          </ScrollView>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, marginHorizontal: 16, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(60,60,67,0.2)', backgroundColor: c.white, paddingLeft: 18, paddingRight: 5, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
            <TextInput
              accessibilityLabel="맡길 일" value={text} onChangeText={setText} onSubmitEditing={submit} returnKeyType="send" maxLength={80}
              placeholder="맡길 일을 직접 적어보세요" placeholderTextColor={c.gray3}
              style={[{ flex: 1, minWidth: 0, fontFamily: font[400], fontSize: 16, color: c.black, padding: 0 }, { outlineStyle: 'none' } as object]}
            />
            <Pressable
              accessibilityRole="button" accessibilityLabel="맡기기" disabled={!text.trim()} onPress={submit} hitSlop={6}
              style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: text.trim() ? c.orange : c.gray4, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="send" color={c.white} />
            </Pressable>
          </View>
        </View>
      </View>

      <Sheet open={!!asking} onClose={() => setAsking(null)}>
        {asking && (
          <>
            <Logo source={logoOf(asking.task.serviceId)} name={asking.task.title} size={48} style={{ marginBottom: 14 }} />
            <Txt size={22} w={700}>{asking.task.title}, 끝났나요?</Txt>
            <Txt color={c.gray} style={{ marginTop: 4 }}>에이전트가 끝났다고 했으면 알려 주세요</Txt>
            <View style={{ gap: 8, marginTop: 24, marginBottom: 18 }}>
              <Btn label="네, 끝났어요" onPress={() => finish(asking)} />
              <Btn kind="gray" label="프롬프트 다시 보기" onPress={() => { setAsking(null); setCurrent(asking.task); router.push('/agent/prompt'); }} />
            </View>
            <View style={{ alignItems: 'center' }}>
              <TextBtn label="맡기지 않기로 했어요" color={c.gray} onPress={() => { dropTask(asking.code); setAsking(null); }} />
            </View>
          </>
        )}
      </Sheet>
    </KeyboardAvoidingView>
  );
}
