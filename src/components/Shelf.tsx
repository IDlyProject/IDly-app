import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { logos, serviceById, type ServiceId } from '@/data/services';
import type { Suggestion } from '@/data/tasks';
import { c, GUTTER } from '@/theme';

import { Logo, Txt } from './ui';

/** 화면 밖까지 이어지는 가로 선반 */
export const Shelf = ({ children, snap }: { children: ReactNode; snap: number }) => (
  <ScrollView
    horizontal showsHorizontalScrollIndicator={false} snapToInterval={snap} decelerationRate="fast"
    contentContainerStyle={{ paddingHorizontal: GUTTER, gap: 12 }} style={{ flexGrow: 0 }}
  >
    {children}
  </ScrollView>
);

const shadow = { boxShadow: '0 4px 10px rgba(0,0,0,0.12)' };

/** 색 바탕 위에 로고 하나, 또는 겹친 로고 두 개 */
export function Art({ ids, bg, size, single = 56, double = 56 }: { ids: ServiceId[]; bg: string; size: number; single?: number; double?: number }) {
  const [a, b] = ids;
  return (
    <View style={{ width: size, height: size, borderRadius: 12, backgroundColor: bg }}>
      {b ? (
        <>
          <Logo source={logos[a]} name={serviceById[a].name} size={double} style={[shadow, { position: 'absolute', left: size * 0.19, top: size * 0.21 }]} />
          <Logo source={logos[b]} name={serviceById[b].name} size={double} style={[shadow, { position: 'absolute', left: size * 0.465, top: size * 0.41 }]} />
        </>
      ) : (
        <Logo source={logos[a]} name={serviceById[a].name} size={single} style={[shadow, { position: 'absolute', left: (size - single) / 2, top: (size - single) / 2 }]} />
      )}
    </View>
  );
}

export function SuggestionShelf({ items, size, onPress }: { items: Suggestion[]; size: number; onPress?: (s: Suggestion) => void }) {
  return (
    <Shelf snap={size + 12}>
      {items.map((s) => (
        <Pressable
          key={s.task.id} disabled={!onPress} onPress={() => onPress?.(s)} accessibilityRole={onPress ? 'button' : undefined}
          style={({ pressed }) => ({ width: size, opacity: pressed ? 0.6 : 1 })}
        >
          <Art ids={s.logos} bg={s.bg} size={size} />
          <Txt size={14} w={500} style={{ marginTop: 8 }}>{s.headline}</Txt>
          <Txt size={13} color={c.orange} style={{ marginTop: 2 }}>{s.task.benefit}</Txt>
        </Pressable>
      ))}
    </Shelf>
  );
}
