import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { requestTask } from '@/components/AgentSheet';
import { Owl } from '@/components/Icon';
import { Art, Shelf } from '@/components/Shelf';
import { useTabBarSpace } from '@/components/TabBar';
import { LargeTitle, Logo, PillBtn, SectionTitle, Txt } from '@/components/ui';
import { useApp } from '@/data/app';
import { logos, serviceById } from '@/data/services';
import { categories, deals, featured, packs, type Category } from '@/data/store';
import { storeTask } from '@/data/tasks';
import { c, GUTTER } from '@/theme';

const filters = ['전체', ...categories] as const;

/** 09 절약 스토어 */
export default function Store() {
  const { top } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const space = useTabBarSpace();
  const points = useApp((s) => s.points);
  const [filter, setFilter] = useState<(typeof filters)[number]>('전체');
  const by = <T extends { tags: Category[] }>(items: T[]) => (filter === '전체' ? items : items.filter((x) => x.tags.includes(filter)));
  const [big, mid, list] = [by(featured), by(packs), by(deals)];
  const card = Math.min(width, 430) - GUTTER * 2;

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: top + 42, paddingBottom: space + 40 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: GUTTER, marginBottom: 15 }}>
        <LargeTitle>스토어</LargeTitle>
        {points > 0 && <Txt w={700} color={c.orange}>리워드 {points.toLocaleString()}P</Txt>}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: GUTTER, gap: 8 }}>
        {filters.map((f) => {
          const on = f === filter;
          return (
            <Pressable
              key={f} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setFilter(f)} hitSlop={{ top: 6, bottom: 6 }}
              style={{ borderRadius: 18, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: on ? c.ink : c.fill }}
            >
              <Txt size={14} w={on ? 700 : 500} color={on ? c.white : c.black}>{f}</Txt>
            </Pressable>
          );
        })}
      </ScrollView>

      {big.length > 0 && (
        <View style={{ marginTop: 17 }}>
          <Shelf snap={card + 12}>
            {big.map((f) => (
              <Pressable
                key={f.id} accessibilityRole="button" onPress={() => requestTask(storeTask(f))}
                style={({ pressed }) => ({ width: card, height: 300, borderRadius: 18, backgroundColor: f.bg, padding: 20, opacity: pressed ? 0.7 : 1 })}
              >
                <Txt size={12} w={700} color={c.orange}>{f.eyebrow}</Txt>
                <Txt size={22} w={700} style={{ marginTop: 4 }}>{f.title}</Txt>
                <Txt size={14} color={c.ink2} style={{ marginTop: 4 }}>{f.sub}</Txt>
                <View style={{ flexDirection: 'row', gap: 12, marginTop: 'auto', marginBottom: 20, marginLeft: 20 }}>
                  {f.logos.map((id, i) => (
                    <Logo key={id} source={logos[id]} name={serviceById[id].name} size={72} radius={18} style={{ marginTop: i % 2 ? 18 : 0, boxShadow: '0 6px 16px rgba(0,0,0,0.15)' }} />
                  ))}
                </View>
              </Pressable>
            ))}
          </Shelf>
        </View>
      )}

      {mid.length > 0 && (
        <View style={{ marginTop: big.length ? 48 : 28, gap: 10 }}>
          <View style={{ paddingHorizontal: GUTTER }}><SectionTitle>인기 절약팩</SectionTitle></View>
          <Shelf snap={172}>
            {mid.map((p) => (
              <Pressable key={p.id} accessibilityRole="button" onPress={() => requestTask(storeTask(p))} style={({ pressed }) => ({ width: 160, opacity: pressed ? 0.6 : 1 })}>
                <Art ids={p.logos} bg={p.bg} size={160} single={72} />
                <Txt size={14} w={500} style={{ marginTop: 8 }}>{p.title}</Txt>
                <Txt size={13} color={c.gray} style={{ marginTop: 1 }}>{p.sub}</Txt>
                <Txt size={13} color={c.orange}>{p.benefit}</Txt>
              </Pressable>
            ))}
          </Shelf>
        </View>
      )}

      {list.length > 0 && (
        <View style={{ marginTop: big.length || mid.length ? 36 : 28, paddingHorizontal: GUTTER }}>
          <SectionTitle>카드와 통신사 혜택</SectionTitle>
          <View style={{ marginTop: 10 }}>
            {list.map((d, i) => (
              <View key={d.id}>
                {i > 0 && <View style={{ marginLeft: 64, height: StyleSheet.hairlineWidth, backgroundColor: c.separator }} />}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}>
                  <Logo source={logos[d.logos[0]]} name={d.title} size={52} radius={12} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Txt w={500}>{d.title}</Txt>
                    <Txt size={13} color={c.gray}>{d.sub}</Txt>
                  </View>
                  <PillBtn label="받기" a11y={`${d.title} 받기`} onPress={() => requestTask(storeTask(d))} />
                </View>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 28, borderRadius: 14, backgroundColor: c.orange8, paddingVertical: 12, paddingHorizontal: 14 }}>
            <Owl size={28} />
            <Txt size={14} w={500} color={c.orangeText} style={{ flex: 1 }}>받기를 누르면 에이전트가 대신 신청할 수 있게 프롬프트를 만들어드려요</Txt>
          </View>
        </View>
      )}
    </ScrollView>
  );
}
