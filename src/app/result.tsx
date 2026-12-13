import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { LoginSheet } from '@/components/LoginSheet';
import { SuggestionShelf } from '@/components/Shelf';
import { SpendChart } from '@/components/SpendChart';
import { Ambient, Btn, Footer, LargeTitle, NavBar, SectionTitle, Txt } from '@/components/ui';
import { useApp, type Auth } from '@/data/app';
import { savingOf, suggestionsOf, totalOf } from '@/data/tasks';
import { won } from '@/lib/format';
import { c, GUTTER } from '@/theme';

/** 04 분석 결과, 05 로그인 */
export default function Result() {
  const { subs, finishOnboarding } = useApp();
  const [login, setLogin] = useState(false);
  const total = totalOf(subs);
  const saving = savingOf(subs);
  const suggestions = suggestionsOf(subs);

  if (!subs.length) return <Redirect href="/pick" />;

  const start = (auth: Auth) => {
    setLogin(false);
    finishOnboarding(auth);
    if (router.canDismiss()) router.dismissAll();
    router.replace('/home');
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.white }}>
      <Ambient />
      <NavBar onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 12, paddingBottom: 150 }}>
        <View style={{ paddingHorizontal: GUTTER }}>
          <LargeTitle>분석 결과</LargeTitle>
          {saving > 0 ? (
            <>
              <Txt size={13} color={c.gray} style={{ marginTop: 8 }}>매달 아낄 수 있는 돈</Txt>
              <Txt size={36} w={700} lh={1.3} color={c.orange} style={{ marginTop: 10 }}>{won(saving)}</Txt>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, borderRadius: 14, padding: 8, paddingLeft: 16, backgroundColor: 'rgba(255,255,255,0.8)' }}>
                <Txt color={c.gray3} style={{ textDecorationLine: 'line-through' }}>{won(total)}</Txt>
                <Icon name="arrow" color={c.ink} />
                <Txt size={17} w={700} color={c.ink} style={{ flex: 1 }}>{won(total - saving)}</Txt>
                <View style={{ borderRadius: 10, backgroundColor: c.orange12, paddingHorizontal: 10, paddingVertical: 5 }}>
                  <Txt size={13} w={700} color={c.orangeDeep}>1년 {won(saving * 12)}</Txt>
                </View>
              </View>
            </>
          ) : (
            <Txt color={c.gray} style={{ marginTop: 8 }}>
              {total > 0 ? '지금 구독은 이미 알뜰하게 쓰고 있어요. 더 싼 방법이 나오면 알려드릴게요' : '금액을 알면 아낄 방법을 찾을 수 있어요. 메일을 연결하면 금액까지 찾아드려요'}
            </Txt>
          )}
          {total > 0 && (
            <View style={{ marginTop: 32, gap: 10 }}>
              <SectionTitle>다른 사람들과 비교</SectionTitle>
              <SpendChart total={total} />
            </View>
          )}
        </View>
        {suggestions.length > 0 && (
          <View style={{ marginTop: 48, gap: 10 }}>
            <View style={{ paddingHorizontal: GUTTER }}><SectionTitle>이렇게 아낄 수 있어요</SectionTitle></View>
            <SuggestionShelf items={suggestions} size={160} />
          </View>
        )}
      </ScrollView>
      <Footer>
        <Btn label="똑똑한 계정 관리 시작하기" onPress={() => setLogin(true)} />
      </Footer>
      <LoginSheet open={login} onClose={() => setLogin(false)} onPick={start} />
    </View>
  );
}
