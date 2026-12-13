import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Btn, Cell, Footer, Group, LargeTitle, NavBar, Txt } from '@/components/ui';
import { useApp } from '@/data/app';
import { logoOf, mailFindings } from '@/data/services';
import { idleOf } from '@/data/tasks';
import { won } from '@/lib/format';
import { c, GUTTER } from '@/theme';

/** 07-3 메일에서 찾은 구독 */
export default function Found() {
  const { subs, cleared, cardsRemoved, addFindings } = useApp();
  const [items] = useState(() => mailFindings.filter((f) => !subs.some((s) => s.id === f.id)));
  const [knownCount] = useState(subs.length);
  const [picked, setPicked] = useState<string[]>(() => items.map((f) => f.id));
  const idle = idleOf(subs, cleared, cardsRemoved).filter((a) => !items.some((f) => f.id === a.id));
  const sum = items.reduce((a, f) => a + f.price, 0);

  const finish = (ids: string[]) => {
    addFindings(ids);
    if (router.canDismiss()) router.dismissAll();
    router.navigate('/accounts');
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.white }}>
      <NavBar onBack={() => (router.canGoBack() ? router.back() : router.replace('/home'))} step={3} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 12, paddingHorizontal: GUTTER, paddingBottom: 150 }}>
        <LargeTitle size={28}>{items.length ? `새로 찾은 구독 ${items.length}개` : '빠진 구독이 없어요'}</LargeTitle>
        <Txt color={c.gray} style={{ marginTop: 8 }}>
          {items.length ? `내 계정 ${knownCount}개에 없던 구독이에요. 매달 ${won(sum)}이 더 나가고 있어요` : '메일함에 있는 구독은 이미 모두 내 계정에 있어요'}
        </Txt>

        {items.length > 0 && (
          <Group style={{ marginTop: 24 }}>
            {items.map((f, i) => {
              const on = picked.includes(f.id);
              return (
                <Cell
                  key={f.id} first={i === 0} source={logoOf(f.id)} name={f.name} sub={f.note} right={won(f.price)} rightColor={c.black}
                  trailing={<Icon name={on ? 'checkCircle' : 'circle'} color={on ? c.orange : c.gray4} />}
                  onPress={() => setPicked(on ? picked.filter((x) => x !== f.id) : [...picked, f.id])}
                />
              );
            })}
          </Group>
        )}

        {idle.length > 0 && (
          <>
            <Txt size={13} color={c.gray} style={{ marginLeft: 16, marginTop: 28, marginBottom: 8 }}>가입만 해 둔 계정</Txt>
            <Group>
              {idle.map((a, i) => <Cell key={a.id} first={i === 0} source={logoOf(a.id)} name={a.name} sub={a.note} />)}
            </Group>
            <Txt size={13} color={c.gray} style={{ marginLeft: 16, marginTop: 8 }}>내 계정에서 한 번에 정리할 수 있어요</Txt>
          </>
        )}
      </ScrollView>
      <Footer>
        <Btn label={picked.length ? `${picked.length}개 내 계정에 추가하기` : items.length ? '추가하지 않고 끝내기' : '내 계정 보기'} onPress={() => finish(picked)} />
      </Footer>
    </View>
  );
}
