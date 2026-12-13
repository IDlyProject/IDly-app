import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Receipt } from '@/components/Receipt';
import { Sheet } from '@/components/Sheet';
import { SubSheet } from '@/components/SubSheet';
import { Ambient, Btn, Footer, LargeTitle, NavBar, Txt } from '@/components/ui';
import { useApp } from '@/data/app';
import { totalOf } from '@/data/tasks';
import { won } from '@/lib/format';
import { c, GUTTER } from '@/theme';

/** 02 구독 영수증, 03 분석 중 */
export default function ReceiptScreen() {
  const { subs, clearSubs } = useApp();
  const [checked, setChecked] = useState<number>();
  const [menu, setMenu] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const analyzing = checked != null;

  // 한 줄씩 확인하고 끝나면 바로 결과로 넘어간다. TODO: 백엔드 분석 결과를 받으면 교체
  useEffect(() => {
    if (checked == null) return;
    const t = setTimeout(() => (checked >= subs.length ? router.push('/result') : setChecked(checked + 1)), checked >= subs.length ? 600 : 650);
    return () => clearTimeout(t);
  }, [checked, subs.length]);

  // 결과에서 돌아오면 처음 영수증 상태로 되돌린다
  useFocusEffect(useCallback(() => () => setChecked(undefined), []));

  // 편집하다 구독을 모두 지우면 고르기 화면으로 보낸다
  useEffect(() => {
    if (subs.length) return;
    if (router.canGoBack()) router.back();
    else router.replace('/pick');
  }, [subs.length]);

  const caption = analyzing
    ? `구독 ${subs.length}개 중 ${Math.min(checked, subs.length)}개 확인했어요`
    : editMode
      ? '고칠 구독을 눌러 주세요'
      : `구독 ${subs.length}개, 매달 ${won(totalOf(subs))}`;

  return (
    <View style={{ flex: 1, backgroundColor: c.white }}>
      <Ambient />
      <NavBar onBack={() => (analyzing ? setChecked(undefined) : router.back())} onMore={analyzing || editMode ? undefined : () => setMenu(true)} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 12, paddingBottom: 130 }}>
        <View style={{ paddingHorizontal: GUTTER, marginBottom: 35 }}>
          <LargeTitle>내 구독 영수증</LargeTitle>
          <Txt size={13} color={c.gray} style={{ marginTop: 8 }} accessibilityLiveRegion="polite">{caption}</Txt>
        </View>
        <Receipt subs={subs} checked={checked} onEdit={editMode ? setEditing : undefined} />
      </ScrollView>
      <Footer>
        {analyzing ? (
          <Btn label="분석 중" loading />
        ) : editMode ? (
          <Btn label="다 고쳤어요" onPress={() => setEditMode(false)} />
        ) : (
          <Btn label="절약 방법 찾기" onPress={() => setChecked(0)} />
        )}
      </Footer>

      <Sheet open={menu} onClose={() => setMenu(false)} closeButton={false}>
        <View style={{ gap: 8 }}>
          <Btn label="요금제와 금액 고치기" kind="gray" onPress={() => { setMenu(false); setEditMode(true); }} />
          <Btn label="구독 더 추가하기" kind="gray" onPress={() => { setMenu(false); router.back(); }} />
          <Btn label="처음부터 다시 고르기" kind="gray" onPress={() => { setMenu(false); clearSubs(); }} />
        </View>
      </Sheet>
      <SubSheet id={editing} onClose={() => setEditing(null)} />
    </View>
  );
}
