import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';

import { logoOf } from '@/data/services';
import { suggestionFor, totalOf, type Sub } from '@/data/tasks';
import { won } from '@/lib/format';
import { c } from '@/theme';

import { Icon } from './Icon';
import { Logo, Spinner, Txt } from './ui';

const TEETH = 20;
const PAPER = 329;
const step = PAPER / TEETH;
const zigzag = `M0 0H${PAPER}${Array.from({ length: TEETH }, (_, i) => {
  const x = PAPER - i * step;
  return `V1L${(x - step / 2).toFixed(1)} 10L${(x - step).toFixed(1)} 1`;
}).join('')}Z`;

/** 분석이 끝난 줄의 금액 */
function Result({ sub, subs }: { sub: Sub; subs: Sub[] }) {
  const found = suggestionFor(sub, subs);
  if (!found) return <Txt color={c.gray}>{sub.price == null ? '금액 모름' : '지금이 알뜰해요'}</Txt>;
  return (
    <View style={{ alignItems: 'flex-end', gap: 1 }}>
      <Txt size={12} color={c.gray3} style={{ textDecorationLine: 'line-through' }}>{won(sub.price!)}</Txt>
      <Txt size={14} w={700} color={c.orange}>{won(found.task.saving)} 아껴요</Txt>
    </View>
  );
}

/**
 * 구독 영수증.
 * checked가 있으면 그 줄까지 분석이 끝난 것으로 그리고, onEdit이 있으면 줄을 눌러 금액을 고칠 수 있다.
 */
export function Receipt({ subs, checked, onEdit }: { subs: Sub[]; checked?: number; onEdit?: (id: string) => void }) {
  const analyzing = checked != null;
  const [height, setHeight] = useState(0);
  const [printed, setPrinted] = useState(false);
  const [p] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!height || printed) return;
    const anim = Animated.timing(p, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' });
    anim.start(({ finished }) => finished && setPrinted(true));
    return () => anim.stop();
    // 높이를 처음 잰 순간에만 한 번 출력한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [height > 0]);

  return (
    <View style={{ paddingHorizontal: 20 }}>
      <View style={{ height: 10, borderRadius: 5, backgroundColor: c.dot }} />
      <View style={{ marginHorizontal: -8, paddingHorizontal: 20, marginTop: -5, paddingBottom: 30, overflow: printed ? 'visible' : 'hidden', zIndex: -1 }}>
        <Animated.View
          onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
          style={{ opacity: height ? 1 : 0, transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [-height || -1, 0] }) }] }}
        >
          <View style={{ backgroundColor: c.white, paddingHorizontal: 20, paddingTop: 27, paddingBottom: 18, boxShadow: '0 10px 28px rgba(38,46,77,0.10)' }}>
            {subs.map((sub, i) => (
              <Pressable
                key={sub.id} disabled={!onEdit} onPress={() => onEdit?.(sub.id)}
                accessibilityRole={onEdit ? 'button' : undefined} accessibilityHint={onEdit ? '금액 고치기' : undefined}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, minHeight: analyzing && i < checked && suggestionFor(sub, subs) ? 52 : 48, opacity: pressed ? 0.6 : 1 })}
              >
                <Logo source={logoOf(sub.id)} name={sub.name} size={32} />
                <Txt style={{ flex: 1 }} numberOfLines={1}>{sub.name}</Txt>
                {!analyzing ? (
                  <Txt color={sub.price == null ? c.gray3 : c.black}>{sub.price == null ? '금액 모름' : won(sub.price)}</Txt>
                ) : i < checked ? (
                  <Result sub={sub} subs={subs} />
                ) : i === checked ? (
                  <Spinner />
                ) : (
                  <Txt color={c.gray4}>{sub.price == null ? '금액 모름' : won(sub.price)}</Txt>
                )}
                {onEdit && <Icon name="chevron" color={c.gray4} />}
              </Pressable>
            ))}
            <Svg width="100%" height={1} style={{ marginTop: 10, marginBottom: 14 }}>
              <Line x1="0" y1="0.5" x2="100%" y2="0.5" stroke={c.gray4} strokeDasharray="4 4" />
            </Svg>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Txt size={17} w={700}>합계 {subs.length}건</Txt>
              <Txt size={22} w={700}>{won(totalOf(subs))}</Txt>
            </View>
          </View>
          <Svg width="100%" height={14} viewBox={`0 0 ${PAPER} 14`} preserveAspectRatio="none" style={{ marginTop: -1 }}>
            <Path d={zigzag} fill="#1A1A33" fillOpacity={0.05} transform="translate(0 3)" />
            <Path d={zigzag} fill="#1A1A33" fillOpacity={0.09} transform="translate(0 1.2)" />
            <Path d={zigzag} fill={c.white} />
          </Svg>
        </Animated.View>
        <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0.06)', 'rgba(0,0,0,0)']} style={{ position: 'absolute', top: 5, left: 20, right: 20, height: 16 }} />
      </View>
    </View>
  );
}
