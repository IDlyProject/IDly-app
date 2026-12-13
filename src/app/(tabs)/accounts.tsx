import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { requestTask } from '@/components/AgentSheet';
import { Icon } from '@/components/Icon';
import { SubSheet } from '@/components/SubSheet';
import { useTabBarSpace } from '@/components/TabBar';
import { Btn, Cell, Group, LargeTitle, TextBtn, Txt } from '@/components/ui';
import { useApp } from '@/data/app';
import { logoOf } from '@/data/services';
import { cancelTask, deleteTask, idleOf, removeCardTask, totalOf } from '@/data/tasks';
import { monthDay, nextBilling, won } from '@/lib/format';
import { c, GUTTER } from '@/theme';

/** 07 내 계정 */
export default function Accounts() {
  const { top } = useSafeAreaInsets();
  const space = useTabBarSpace();
  const { subs, cleared, cardsRemoved } = useApp();
  const [editing, setEditing] = useState<string | null>(null);

  const rows = subs
    .map((s) => ({ ...s, next: s.day == null ? null : nextBilling(s.day, s.month) }))
    .sort((a, b) => (a.next?.getTime() ?? Infinity) - (b.next?.getTime() ?? Infinity));
  const idle = idleOf(subs, cleared, cardsRemoved);
  const unknown = subs.filter((s) => s.price == null).length;
  const next = rows[0]?.next;

  const stats = [
    { label: '매달 구독료', value: won(totalOf(subs)), note: next ? `다음 결제 ${monthDay(next)}` : subs.length ? '결제일 모름' : '등록 전', grow: 111 },
    { label: '구독 중', value: `${subs.length}개`, note: unknown ? `금액 모름 ${unknown}개` : subs.length ? '금액 모두 확인' : '등록 전', grow: 84 },
    { label: '안 쓰는 계정', value: `${idle.length}개`, note: idle.length ? '정리하면 안전해요' : '깔끔해요', grow: 110, hot: idle.length > 0 },
  ];

  return (
    <View style={{ flex: 1 }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: top + 42, paddingBottom: space + 40, paddingHorizontal: GUTTER }}>
        <LargeTitle>내 계정</LargeTitle>

        <View style={{ marginTop: 15, borderRadius: 22, backgroundColor: c.card, padding: 20, paddingBottom: 18, gap: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {stats.map((s, i) => (
              <View key={s.label} style={{ flex: s.grow, flexDirection: 'row', alignItems: 'center' }}>
                {i > 0 && <View style={{ width: 1, height: 52, backgroundColor: c.hairline, marginRight: 10 }} />}
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt size={13} w={500} color={c.gray} numberOfLines={1}>{s.label}</Txt>
                  <Txt size={i ? 22 : 21} w={700} lh={1.3} color={s.hot ? c.orange : c.black} numberOfLines={1} adjustsFontSizeToFit>{s.value}</Txt>
                  <Txt size={12} color={c.gray} numberOfLines={1}>{s.note}</Txt>
                </View>
              </View>
            ))}
          </View>
          <Btn compact kind="white" label="해지와 변경은 AI 에이전트에게 맡기기" onPress={() => router.navigate('/tasks')} />
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, marginTop: 28, marginBottom: 8 }}>
          <Txt size={13} color={c.gray}>구독 중 {subs.length}, 다음 결제 순</Txt>
          <TextBtn label="직접 추가하기" onPress={() => router.push('/pick')} />
        </View>
        {rows.length ? (
          <Group>
            {rows.map((s, i) => (
              <Cell
                key={s.id} first={i === 0} source={logoOf(s.id)} name={s.name} onPress={() => setEditing(s.id)}
                sub={[s.plan, s.next ? `${monthDay(s.next)} 결제` : '결제일 모름'].filter(Boolean).join(', ')}
                right={s.price == null ? '금액 모름' : won(s.price)} rightColor={s.price == null ? c.gray4 : c.gray}
              />
            ))}
          </Group>
        ) : (
          <Group style={{ padding: 20 }}><Txt color={c.gray} center>아직 등록한 구독이 없어요</Txt></Group>
        )}

        {idle.length > 0 && (
          <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, marginTop: 28, marginBottom: 8 }}>
              <Txt size={13} color={c.gray}>가입만 하고 안 쓰는 계정 {idle.length}</Txt>
              <TextBtn label="모두 정리하기" onPress={() => requestTask(deleteTask(idle.map((a) => a.id)))} />
            </View>
            <Group>
              {idle.map((a, i) => (
                <Cell
                  key={a.id} first={i === 0} source={logoOf(a.id)} name={a.name} sub={a.note}
                  right={a.hasCard ? '결제 수단 있음' : '무료 회원'} rightColor={a.hasCard ? c.orangeDeep : c.gray}
                  onPress={() => requestTask(a.hasCard ? removeCardTask(a.id) : deleteTask([a.id]))}
                />
              ))}
            </Group>
          </>
        )}

        <Btn
          kind="gray" compact icon={<Icon name="mail" size={20} />} label="메일로 빠진 구독 더 찾기" style={{ marginTop: 28, minHeight: 48 }}
          onPress={() => {
            const { status } = useApp.getState().scan;
            router.push(status === 'running' ? '/mail/scan' : status === 'done' ? '/mail/found' : '/mail/connect');
          }}
        />
      </ScrollView>
      <SubSheet id={editing} onClose={() => setEditing(null)} onCancelService={(s) => { setEditing(null); requestTask(cancelTask(s)); }} />
    </View>
  );
}
