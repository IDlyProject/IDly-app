import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, Owl } from '@/components/Icon';
import { useKeyboardOpen, useTabBarSpace } from '@/components/TabBar';
import { Logo, NavBar, Txt } from '@/components/ui';
import { REVIEW_REWARD, useApp } from '@/data/app';
import { isServiceId, logoOf, serviceById } from '@/data/services';
import { clock, josa } from '@/lib/format';
import { c, font } from '@/theme';

type Message =
  | { from: 'idly'; text: string }
  | { from: 'me'; text: string }
  | { from: 'reward' };
type Step = 'first' | 'second' | 'more' | 'end';

const chipsFor = (step: Step, left: boolean) =>
  ({
    first: left ? ['가격이 계속 올라서', '볼 게 없어서', '가끔만 써서', '다른 데로 옮겨서'] : ['자주 써서 만족해요', '값이 조금 비싸요', '없으면 불편해요', '기능이 아쉬워요'],
    second: left ? ['쓰는 달만 결제', '더 싼 요금제', '광고 줄이기'] : ['가격 낮추기', '기능 늘리기', '지금이 좋아요'],
    more: ['좋아요', '다음에 할게요'],
    end: [],
  })[step];

/** 08-4 서비스 후기. 한 서비스에 두 번 묻고 리워드를 준다 */
export default function Review() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { bottom } = useSafeAreaInsets();
  const space = useTabBarSpace();
  const keyboard = useKeyboardOpen();
  const entry = useApp((s) => s.started.find((x) => x.code === code));
  const { subs, reviewed, addReview } = useApp();
  const scroller = useRef<ScrollViewInstance>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [openedAt] = useState(() => clock());

  const firstId = entry?.task.serviceId ?? null;
  const nameOf = (id: string | null) => (id && isServiceId(id) ? serviceById[id].name : subs.find((s) => s.id === id)?.name ?? '이 서비스');
  const [target, setTarget] = useState(firstId);
  const [step, setStep] = useState<Step>('first');
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState('');
  const left = target === firstId && (entry?.task.kind === 'cancel' || entry?.task.kind === 'delete');
  const ask = (id: string | null) => `${nameOf(id)} 써 보니 어땠어요? 좋았던 점도 아쉬운 점도 괜찮아요`;
  const [messages, setMessages] = useState<Message[]>(() => [{ from: 'idly', text: ask(firstId) }]);

  useEffect(() => () => clearTimeout(timer.current), []);

  if (!entry) {
    return (
      <View style={{ flex: 1 }}>
        <NavBar onBack={() => router.navigate('/tasks')} />
        <Txt color={c.gray} center style={{ marginTop: 80 }}>맡긴 일을 찾을 수 없어요</Txt>
      </View>
    );
  }

  const reply = (next: Step, ...more: Message[]) => {
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, ...more]);
      setStep(next);
    }, 700);
  };

  // TODO: 답변을 백엔드로 보내고, 다음 질문을 받아 온다
  const send = (raw: string) => {
    const t = raw.trim();
    if (!t || typing || step === 'end') return;
    setText('');
    setMessages((m) => [...m, { from: 'me', text: t }]);
    if (step === 'first') {
      reply('second', { from: 'idly', text: left ? '그렇군요. 뭐가 바뀌면 다시 쓸 것 같아요?' : '그렇군요. 하나만 바꿀 수 있다면 뭘 바꾸고 싶어요?' });
    } else if (step === 'second') {
      const done = target ? [...reviewed, target] : reviewed;
      if (target) addReview(target);
      const next = subs.find((s) => isServiceId(s.id) && !done.includes(s.id));
      reply(
        next ? 'more' : 'end',
        { from: 'idly', text: `좋은 의견 고마워요. 이름과 연락처를 빼고 ${nameOf(target)} 팀에 전달할게요` },
        { from: 'reward' },
        { from: 'idly', text: next ? `쓰고 있는 ${next.name}도 한마디 해 줄래요? ${REVIEW_REWARD}P 더 드려요` : '오늘은 여기까지예요. 또 궁금한 게 생기면 물어볼게요' },
      );
      setTarget(next?.id ?? null);
    } else if (t === '다음에 할게요') {
      reply('end', { from: 'idly', text: '알겠어요. 생각나면 언제든 맡기기에서 후기를 남겨 주세요' });
    } else {
      reply('first', { from: 'idly', text: ask(target) });
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: c.white }}>
      <View>
        <NavBar onBack={() => (router.canGoBack() ? router.back() : router.navigate('/tasks'))} />
        <View style={{ alignItems: 'center', gap: 2, marginTop: -42, paddingBottom: 11 }} pointerEvents="none">
          <Owl size={44} />
          <Txt size={12} w={500}>아이들리</Txt>
        </View>
        <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.separator }} />
      </View>

      <ScrollView
        ref={scroller} style={{ flex: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 10 }}
        onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })}
      >
        <Txt size={11} w={500} color={c.gray} center>{openedAt}</Txt>
        <View style={{ alignSelf: 'flex-start', maxWidth: '92%', flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, backgroundColor: 'rgba(242,106,27,0.10)', paddingVertical: 12, paddingLeft: 14, paddingRight: 18 }}>
          <Logo source={logoOf(firstId)} name={entry.task.title} size={40} />
          <View style={{ flexShrink: 1 }}>
            <Txt w={700}>{entry.task.title} 확인했어요</Txt>
            <Txt size={13} w={500} color={c.orange}>{entry.task.benefit}</Txt>
          </View>
        </View>

        {messages.map((m, i) =>
          m.from === 'reward' ? (
            <View key={i} style={{ alignSelf: 'flex-start', maxWidth: '86%', gap: 4, borderRadius: 18, backgroundColor: c.white, paddingVertical: 14, paddingHorizontal: 16, boxShadow: '0 4px 16px rgba(26,31,64,0.10)' }}>
              <Txt size={12} w={700} color={c.orange}>후기 리워드</Txt>
              <Txt size={20} w={700}>{REVIEW_REWARD}P 쌓였어요</Txt>
              <Txt size={13} color={c.gray}>모은 리워드는 스토어에서 볼 수 있어요</Txt>
            </View>
          ) : (
            <View key={i} style={{ alignSelf: m.from === 'me' ? 'flex-end' : 'flex-start', maxWidth: '75%', borderRadius: 19, backgroundColor: m.from === 'me' ? c.orange : '#E9E9EB', paddingVertical: 9, paddingHorizontal: 14 }}>
              <Txt size={16} color={m.from === 'me' ? c.white : c.black}>{m.text}</Txt>
            </View>
          ),
        )}

        {typing ? (
          <View accessibilityLabel="아이들리가 쓰는 중" style={{ alignSelf: 'flex-start', flexDirection: 'row', gap: 5, borderRadius: 19, backgroundColor: '#E9E9EB', paddingVertical: 15, paddingHorizontal: 16 }}>
            {[0.35, 0.6, 1].map((o) => <View key={o} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.gray, opacity: o }} />)}
          </View>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, maxWidth: 310, marginTop: -4 }}>
            {chipsFor(step, left).map((chip) => (
              <Pressable
                key={chip} accessibilityRole="button" onPress={() => send(chip)}
                style={({ pressed }) => ({ borderRadius: 17, borderWidth: 1, borderColor: 'rgba(242,106,27,0.45)', backgroundColor: pressed ? c.orange12 : c.white, paddingHorizontal: 12, paddingVertical: 7 })}
              >
                <Txt size={13} w={500} color={c.orange}>{chip}</Txt>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: keyboard ? 10 : Math.max(space + 10, bottom) }}>
        {step !== 'end' && (
          <View style={{ flexDirection: 'row', alignItems: 'center', height: 42, borderRadius: 21, borderWidth: 1, borderColor: 'rgba(60,60,67,0.25)', paddingLeft: 16, paddingRight: 5 }}>
            <TextInput
              accessibilityLabel={`${josa(nameOf(target), '을', '를')} 쓴 느낌`} value={text} onChangeText={setText} onSubmitEditing={() => send(text)} returnKeyType="send" maxLength={200}
              placeholder="하고 싶은 말을 자유롭게 적어 주세요" placeholderTextColor={c.gray3}
              style={[{ flex: 1, minWidth: 0, fontFamily: font[400], fontSize: 15, color: c.black, padding: 0 }, { outlineStyle: 'none' } as object]}
            />
            <Pressable
              accessibilityRole="button" accessibilityLabel="보내기" disabled={!text.trim()} onPress={() => send(text)} hitSlop={8}
              style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: text.trim() ? c.orange : c.gray4, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="send" size={14} color={c.white} />
            </Pressable>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
