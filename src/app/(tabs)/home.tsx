import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { requestTask } from '@/components/AgentSheet';
import { Icon, Owl } from '@/components/Icon';
import { LoginSheet } from '@/components/LoginSheet';
import { Sheet } from '@/components/Sheet';
import { SuggestionShelf } from '@/components/Shelf';
import { useTabBarSpace } from '@/components/TabBar';
import { Btn, LargeTitle, SectionTitle, Spinner, Txt } from '@/components/ui';
import { useApp } from '@/data/app';
import { savingOf, suggestionsOf, totalOf } from '@/data/tasks';
import { won } from '@/lib/format';
import { c, GUTTER } from '@/theme';

/** 메일 연결 상태에 따라 안내가 바뀐다 */
function MailBanner() {
  const { scan, mailConnected } = useApp();
  const view =
    scan.status === 'running'
      ? { title: '메일을 읽고 있어요', desc: `${scan.total.toLocaleString()}통 중 ${scan.read.toLocaleString()}통 확인했어요`, to: '/mail/scan' as const }
      : scan.status === 'done'
        ? { title: '메일을 다 읽었어요', desc: '새로 찾은 구독을 확인해 보세요', to: '/mail/found' as const }
        : mailConnected
          ? { title: '새로 생긴 구독이 있나요?', desc: '메일을 다시 읽고 찾아드려요', to: '/mail/connect' as const }
          : { title: '기억 안 나는 구독이 있나요?', desc: '메일을 연결하면 빠짐없이 찾아드려요', to: '/mail/connect' as const };
  return (
    <Pressable
      accessibilityRole="button" onPress={() => router.push(view.to)}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 16, backgroundColor: c.card, opacity: pressed ? 0.6 : 1 })}
    >
      <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center' }}>
        {scan.status === 'running' ? <Spinner color={c.orange} /> : <Icon name="mail" />}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt w={700}>{view.title}</Txt>
        <Txt size={13} color={c.gray}>{view.desc}</Txt>
      </View>
      <Icon name="chevron" color={c.gray4} />
    </Pressable>
  );
}

/** 06 홈 */
export default function Home() {
  const { top } = useSafeAreaInsets();
  const space = useTabBarSpace();
  const { subs, auth, finishOnboarding, reset } = useApp();
  const [profile, setProfile] = useState(false);
  const [login, setLogin] = useState(false);
  const total = totalOf(subs);
  const saving = savingOf(subs);
  const suggestions = suggestionsOf(subs);
  const rate = total ? saving / total : 0;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: top + 42, paddingBottom: space + 40 }}>
        <View style={{ paddingHorizontal: GUTTER }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15 }}>
            <LargeTitle>홈</LargeTitle>
            <Pressable accessibilityRole="button" accessibilityLabel="내 정보" hitSlop={8} onPress={() => setProfile(true)}><Owl size={36} /></Pressable>
          </View>

          <View style={{ borderRadius: 22, backgroundColor: c.card, padding: 20, paddingBottom: 18, gap: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt size={13} w={500} color={c.gray}>이번 달 구독료</Txt>
                <Txt size={26} w={700} lh={1.25} adjustsFontSizeToFit numberOfLines={1}>{won(total)}</Txt>
                <Txt size={12} color={c.gray}>구독 {subs.length}개</Txt>
              </View>
              <View style={{ width: 1, height: 56, backgroundColor: c.hairline }} />
              <View style={{ flex: 1, gap: 2, paddingLeft: 18 }}>
                <Txt size={13} w={500} color={c.gray}>아낄 수 있는 돈</Txt>
                <Txt size={26} w={700} lh={1.25} color={c.orange} adjustsFontSizeToFit numberOfLines={1}>{won(saving)}</Txt>
                <Txt size={12} color={c.gray}>{suggestions.length ? `제안 ${suggestions.length}개` : subs.length ? '이미 알뜰해요' : '구독을 추가해 보세요'}</Txt>
              </View>
            </View>
            {saving > 0 && (
              <View style={{ gap: 6 }}>
                <View style={{ flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden' }}>
                  <View style={{ flex: 1 - rate, backgroundColor: c.ink }} />
                  <View style={{ flex: rate, backgroundColor: c.orange }} />
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Txt size={12} w={500} color={c.ink2}>아끼면 매달 {won(total - saving)}</Txt>
                  <Txt size={12} w={700} color={c.orange}>{Math.round(rate * 100)}% 줄어요</Txt>
                </View>
              </View>
            )}
            <Btn
              compact kind="white" label={saving > 0 ? `${won(saving)} 아끼러 가기` : subs.length ? '다른 절약 방법 둘러보기' : '구독 추가하기'}
              onPress={() => (subs.length ? router.navigate(saving > 0 ? '/tasks' : '/store') : router.push('/pick'))}
            />
          </View>

          <View style={{ marginTop: 20 }}><MailBanner /></View>
        </View>

        {suggestions.length > 0 && (
          <View style={{ marginTop: 36, gap: 10 }}>
            <View style={{ paddingHorizontal: GUTTER }}><SectionTitle>나만의 절약팩</SectionTitle></View>
            <SuggestionShelf items={suggestions} size={150} onPress={(s) => requestTask(s.task)} />
          </View>
        )}
      </ScrollView>

      <Sheet open={profile} onClose={() => setProfile(false)}>
        <View style={{ alignItems: 'center', gap: 4, marginBottom: 28 }}>
          <Owl size={56} />
          <Txt size={22} w={700} style={{ marginTop: 12 }}>{auth === 'guest' ? '로그인하지 않았어요' : '로그인했어요'}</Txt>
          <Txt color={c.gray} center>
            {auth === 'guest' ? '구독 정보가 이 기기에만 저장돼 있어요' : `${auth === 'kakao' ? '카카오' : 'Apple'} 계정으로 쓰고 있어요`}
          </Txt>
        </View>
        <View style={{ gap: 8 }}>
          {auth === 'guest' && <Btn label="로그인하기" onPress={() => { setProfile(false); setLogin(true); }} />}
          <Btn kind="gray" label="모두 지우고 처음부터" onPress={() => { setProfile(false); reset(); router.replace('/pick'); }} />
        </View>
      </Sheet>
      <LoginSheet open={login} onClose={() => setLogin(false)} allowGuest={false} onPick={(a) => { finishOnboarding(a); setLogin(false); }} />
    </View>
  );
}
