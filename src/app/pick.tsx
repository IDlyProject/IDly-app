import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BubbleField } from '@/components/BubbleField';
import { Icon } from '@/components/Icon';
import { Btn, Cell, Footer, NavBar, Segmented, TextBtn, Txt } from '@/components/ui';
import { useApp } from '@/data/app';
import { isServiceId, logos, serviceById, services } from '@/data/services';
import { c, font, GUTTER } from '@/theme';

const UNKNOWN = 'unknown';
// 많이 쓰는 구독일수록 크고 가운데에 놓인다
const bubbles = [...services].sort((a, b) => a.order - b.order);

const inputStyle = [{ flex: 1, minWidth: 0, height: 44, fontFamily: font[400], fontSize: 17, color: c.black, padding: 0 }, { outlineStyle: 'none' } as object];

/** 01-1 검색. 없는 구독은 이름만 직접 추가한다 */
function Search({ onClose, onPicked }: { onClose: () => void; onPicked: (id: string) => void }) {
  const { top, bottom } = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const { subs, toggleService, addCustom } = useApp();
  const key = q.trim().replace(/\s/g, '').toLowerCase();
  const found = services.filter((s) => `${s.name}${s.label}${s.id}`.replace(/\s/g, '').toLowerCase().includes(key));
  const name = q.trim();

  const add = () => {
    addCustom(name);
    onPicked(`custom:${name}`);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: c.white }}>
      {found.length > 0 ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: top + 20, paddingHorizontal: 12, paddingBottom: 20 }}>
          {found.map((s, i) => {
            const on = subs.some((x) => x.id === s.id);
            return (
              <Cell
                key={s.id} first={i === 0} source={logos[s.id]} name={s.name}
                sub={s.plans.map((p) => p.name).join(', ')}
                trailing={on ? <Icon name="checkCircle" /> : <Icon name="plus" color={c.gray} />}
                onPress={() => {
                  if (!on) toggleService(s.id);
                  onPicked(s.id);
                }}
              />
            );
          })}
        </ScrollView>
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingTop: top, alignItems: 'center', justifyContent: 'center', padding: GUTTER }}>
          <Icon name="search" size={56} color={c.gray4} />
          <Txt size={22} w={700} lh={1.3} center style={{ marginTop: 16 }}>{`'${name}'에 대한\n결과 없음`}</Txt>
          <Txt color={c.gray} center style={{ marginTop: 8 }}>직접 추가하면 영수증에 담아둘게요</Txt>
          <Pressable
            accessibilityRole="button" onPress={add}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 22, paddingVertical: 10, paddingLeft: 16, paddingRight: 18, borderRadius: 21, backgroundColor: c.orange12, opacity: pressed ? 0.6 : 1 })}
          >
            <Icon name="plus" />
            <Txt size={16} w={700} color={c.orangeDeep}>{`'${name}' 추가하기`}</Txt>
          </Pressable>
        </ScrollView>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20, paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 12 + (q ? 0 : bottom / 2) }}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, borderRadius: 22, backgroundColor: c.fill, paddingLeft: 14, paddingRight: 12 }}>
          <Icon name="search" color="#8A8A8E" />
          <TextInput
            autoFocus accessibilityLabel="구독 이름" value={q} onChangeText={setQ} maxLength={20} returnKeyType="search"
            onSubmitEditing={() => { if (name && found.length === 0) add(); }}
            placeholder="구독 이름" placeholderTextColor="#8A8A8E" style={inputStyle}
          />
          {q !== '' && (
            <Pressable accessibilityRole="button" accessibilityLabel="지우기" hitSlop={12} onPress={() => setQ('')}>
              <Icon name="clear" color="#B7B9BF" />
            </Pressable>
          )}
        </View>
        <TextBtn label="취소" size={17} onPress={onClose} />
      </View>
    </KeyboardAvoidingView>
  );
}

/** 01 구독 고르기 */
export default function Pick() {
  const { top } = useSafeAreaInsets();
  // 온보딩이 끝난 뒤에는 내 계정에서 구독을 추가하러 들어온다
  const { subs, onboarded, toggleService, removeSub, updateSub } = useApp();
  const [searching, setSearching] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [footer, setFooter] = useState(180);
  // 검색에서 돌아올 때는 등장 움직임을 되풀이하지 않는다
  const entered = useRef(false);

  const custom = subs.filter((s) => !isServiceId(s.id));
  const activeSub = subs.find((s) => s.id === active);
  const activeService = activeSub && isServiceId(activeSub.id) && serviceById[activeSub.id].plans.length > 1 ? serviceById[activeSub.id] : null;

  if (searching) {
    return (
      <Search
        onClose={() => setSearching(false)}
        onPicked={(id) => { setActive(id); setSearching(false); }}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.white }}>
      {onboarded && <NavBar onBack={() => (router.canGoBack() ? router.back() : router.replace('/accounts'))} />}
      <View style={{ paddingTop: onboarded ? 12 : top + 16, paddingHorizontal: GUTTER }}>
        <Txt size={30} w={700} lh={1.25} accessibilityRole="header">{'쓰고 있는 구독을\n탭하세요'}</Txt>
        <Txt color={c.gray} style={{ marginTop: 8 }}>기억나는 것만 탭해도 괜찮아요</Txt>
        <Pressable
          accessibilityRole="search" onPress={() => { entered.current = true; setSearching(true); }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, marginTop: 16, borderRadius: 22, backgroundColor: c.fill, paddingHorizontal: 14 }}
        >
          <Icon name="search" color="#8A8A8E" />
          <Txt size={17} color="#8A8A8E">찾는 구독이 없나요?</Txt>
        </Pressable>
      </View>
      <BubbleField
        items={[
          ...bubbles.map((s) => ({ id: s.id, label: s.label, d: s.bubble, logo: logos[s.id], on: subs.some((x) => x.id === s.id) })),
          ...custom.map((s) => ({ id: s.id, label: s.name, d: 96, on: true })),
        ]}
        focus={active} bottomInset={footer} enter={!entered.current}
        onPress={(id) => {
          if (!isServiceId(id)) return removeSub(id);
          setActive(subs.some((x) => x.id === id) ? null : id);
          toggleService(id);
        }}
      />

      <Footer fade={56} onHeight={setFooter}>
        {activeService && activeSub && (
          <View style={{ marginTop: -10, marginBottom: 23, gap: 8 }}>
            <Txt size={13} w={500} color={c.gray} style={{ marginLeft: 4 }}>{activeService.label} 요금제</Txt>
            <Segmented
              value={activeSub.plan ?? UNKNOWN}
              options={[
                ...activeService.plans.map((p) => ({ key: p.name, label: p.name, sub: `${p.price.toLocaleString('ko-KR')}원` })),
                { key: UNKNOWN, label: '몰라요', sub: '나중에' },
              ]}
              onChange={(k) => {
                const plan = activeService.plans.find((p) => p.name === k);
                updateSub(activeSub.id, { plan: plan?.name ?? null, price: plan?.price ?? null });
              }}
            />
          </View>
        )}
        <Btn
          label={subs.length ? `${subs.length}개 골랐어요` : '구독을 골라 주세요'}
          disabled={!subs.length}
          onPress={() => {
            if (!onboarded) router.push('/receipt');
            else if (router.canGoBack()) router.back();
            else router.replace('/accounts');
          }}
        />
      </Footer>
    </View>
  );
}
