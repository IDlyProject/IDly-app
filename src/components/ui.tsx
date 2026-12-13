import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useId, useState, type ReactNode } from 'react';
import {
  Animated, Image, Platform, Pressable, StyleSheet, Text, View,
  type ImageSourcePropType, type StyleProp, type TextProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { c, font, GUTTER } from '@/theme';

import { Icon } from './Icon';

type Weight = 400 | 500 | 700;

export function Txt({
  size = 15, w = 400, color = c.black, lh = 1.35, center, style, ...rest
}: TextProps & { size?: number; w?: Weight; color?: string; lh?: number; center?: boolean }) {
  return (
    <Text
      lineBreakStrategyIOS="hangul-word"
      {...rest}
      style={[
        {
          fontFamily: font[w], fontSize: size, color, lineHeight: Math.round(size * lh), letterSpacing: -size * 0.015,
          includeFontPadding: false, textAlign: center ? 'center' : undefined,
        },
        Platform.OS === 'web' && ({ wordBreak: 'keep-all', overflowWrap: 'anywhere' } as unknown as TextStyle),
        style,
      ]}
    />
  );
}

/** 화면 맨 위 큰 제목 */
export const LargeTitle = ({ children, size = 34 }: { children: ReactNode; size?: number }) => (
  <Txt size={size} w={700} lh={size === 34 ? 1.2 : 1.29} accessibilityRole="header">{children}</Txt>
);

export const SectionTitle = ({ children, count }: { children: ReactNode; count?: number }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
    <Txt size={22} w={700} accessibilityRole="header">{children}</Txt>
    {count != null && <Txt color={c.gray}>{count}</Txt>}
  </View>
);

const pressed = ({ pressed: p }: { pressed: boolean }) => (p ? { opacity: 0.6 } : null);

type BtnProps = {
  label: string;
  onPress?: () => void;
  kind?: 'primary' | 'gray' | 'white';
  disabled?: boolean;
  loading?: boolean;
  /** 카드 안에 들어가는 낮은 버튼 */
  compact?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function Btn({ label, onPress, kind = 'primary', disabled, loading, compact, icon, style }: BtnProps) {
  const off = disabled || loading;
  const bg = off ? c.fill : { primary: c.orange, gray: c.fill, white: c.white }[kind];
  const fg = off ? '#8A8A8E' : kind === 'primary' ? c.white : c.orange;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      onPress={onPress}
      style={(s) => [
        {
          minHeight: compact ? 44 : 52, borderRadius: compact ? 12 : 26, backgroundColor: bg, paddingHorizontal: 16,
          flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        },
        pressed(s),
        style,
      ]}
    >
      {loading ? <Spinner /> : icon}
      <Txt size={compact ? 15 : 17} w={700} color={fg}>{label}</Txt>
    </Pressable>
  );
}

/** 목록 오른쪽의 작은 알약 버튼 */
export const PillBtn = ({ label, onPress, a11y }: { label: string; onPress: () => void; a11y?: string }) => (
  <Pressable
    accessibilityRole="button" accessibilityLabel={a11y} onPress={onPress} hitSlop={8}
    style={(s) => [{ backgroundColor: c.fill, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 16 }, pressed(s)]}
  >
    <Txt size={14} w={700} color={c.orange}>{label}</Txt>
  </Pressable>
);

export const TextBtn = ({ label, onPress, color = c.orange, size = 13, underline, w = 400 }: {
  label: string; onPress: () => void; color?: string; size?: number; underline?: boolean; w?: Weight;
}) => (
  <Pressable accessibilityRole="button" onPress={onPress} hitSlop={12} style={pressed}>
    <Txt size={size} w={w} color={color} style={underline && { textDecorationLine: 'underline' }}>{label}</Txt>
  </Pressable>
);

export function Spinner({ size = 18, color = '#8A8A8E' }: { size?: number; color?: string }) {
  const [spin] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 900, easing: (t) => Math.floor(t * 8) / 8, useNativeDriver: Platform.OS !== 'web' }),
    );
    loop.start();
    return () => loop.stop();
  }, [spin]);
  return (
    <Animated.View style={{ width: size, height: size, transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
      <Icon name="spinner" size={size} color={color} />
    </Animated.View>
  );
}

/** 앱 아이콘. 로고가 없는 서비스는 첫 글자를 보여준다 */
export function Logo({ source, name, size, radius = size * 0.25, style }: {
  source?: ImageSourcePropType; name: string; size: number; radius?: number; style?: StyleProp<ViewStyle>;
}) {
  const box = { width: size, height: size, borderRadius: radius };
  return (
    <View style={[box, { backgroundColor: c.track }, style]}>
      {source ? (
        <Image source={source} style={box} accessibilityIgnoresInvertColors />
      ) : (
        <View style={[box, { alignItems: 'center', justifyContent: 'center' }]}>
          <Txt size={size * 0.4} w={700} color={c.gray}>{name.slice(0, 1)}</Txt>
        </View>
      )}
    </View>
  );
}

const RoundBtn = ({ icon, label, onPress, size = 40 }: { icon: 'back' | 'more' | 'close'; label: string; onPress: () => void; size?: number }) => (
  <Pressable
    accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={8}
    style={(s) => [{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.fill, alignItems: 'center', justifyContent: 'center' }, pressed(s)]}
  >
    <View style={icon === 'back' && { marginRight: 2 }}>
      <Icon name={icon} color={icon === 'close' ? '#8A8A8E' : c.orange} />
    </View>
  </Pressable>
);

export const CloseBtn = ({ onPress }: { onPress: () => void }) => <RoundBtn icon="close" label="닫기" onPress={onPress} size={30} />;

/** 뒤로 가기, 단계 표시, 더 보기 */
export function NavBar({ onBack, onMore, step }: { onBack: () => void; onMore?: () => void; step?: 1 | 2 | 3 }) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: top + 2, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <RoundBtn icon="back" label="뒤로" onPress={onBack} />
      {step && (
        <View accessibilityLabel={`3단계 중 ${step}단계`} style={{ flexDirection: 'row', gap: 4 }}>
          {[1, 2, 3].map((n) => (
            <View key={n} style={{ width: n === step ? 20 : 6, height: 6, borderRadius: 3, backgroundColor: n <= step ? c.orange : c.dot }} />
          ))}
        </View>
      )}
      {onMore ? <RoundBtn icon="more" label="더 보기" onPress={onMore} /> : <View style={{ width: 40 }} />}
    </View>
  );
}

/** 화면 아래에 떠 있는 버튼 영역. 내용이 흰색으로 흐려지며 사라진다 */
export function Footer({ children, fade = 42, onHeight }: { children: ReactNode; fade?: number; onHeight?: (h: number) => void }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" onLayout={(e) => onHeight?.(e.nativeEvent.layout.height - fade)} style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
      <LinearGradient pointerEvents="none" colors={['rgba(255,255,255,0)', '#FFFFFF']} style={{ height: fade }} />
      <View style={{ backgroundColor: c.white, paddingHorizontal: GUTTER, paddingTop: 10, paddingBottom: Math.max(bottom, 20), gap: 8 }}>
        {children}
      </View>
    </View>
  );
}

/** 상단의 옅은 살구색 빛 */
export function Ambient() {
  // 웹에서는 여러 화면이 함께 남아 있어 그라데이션 id가 겹치면 안 된다
  const id = useId().replace(/\W/g, '');
  return (
  <View pointerEvents="none" style={[StyleSheet.absoluteFill, { height: 480 }]}>
    <Svg width="100%" height="100%">
      <Defs>
        <RadialGradient id={`${id}a`} cx="18%" cy="18%" rx="85%" ry="70%">
          <Stop offset="0" stopColor="#FFEDD5" stopOpacity={0.75} />
          <Stop offset="1" stopColor="#FFEDD5" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={`${id}b`} cx="82%" cy="22%" rx="80%" ry="70%">
          <Stop offset="0" stopColor="#FFEDD5" stopOpacity={0.6} />
          <Stop offset="1" stopColor="#FFEDD5" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id}a)`} />
      <Rect width="100%" height="100%" fill={`url(#${id}b)`} />
    </Svg>
  </View>
  );
}

/** iOS 인셋 그룹 목록 */
export const Group = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ backgroundColor: c.card, borderRadius: 14, overflow: 'hidden' }, style]}>{children}</View>
);

export function Cell({ source, name, title = name, sub, right, rightColor = c.gray, trailing, onPress, first, logoSize = 36 }: {
  source?: ImageSourcePropType; name: string; title?: string; sub?: string; right?: string; rightColor?: string;
  trailing?: ReactNode; onPress?: () => void; first?: boolean; logoSize?: number;
}) {
  const body = (
    <>
      {!first && <View style={{ marginLeft: 24 + logoSize, height: StyleSheet.hairlineWidth, backgroundColor: c.separator }} />}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingLeft: 12, paddingRight: 14, minHeight: 59 }}>
        <Logo source={source} name={name} size={logoSize} />
        <View style={{ flex: 1, gap: 1 }}>
          <Txt size={16}>{title}</Txt>
          {!!sub && <Txt size={12} color={c.gray}>{sub}</Txt>}
        </View>
        {!!right && <Txt color={rightColor}>{right}</Txt>}
        {trailing ?? (onPress && <Icon name="chevron" color={c.gray4} />)}
      </View>
    </>
  );
  return onPress ? <Pressable accessibilityRole="button" onPress={onPress} style={pressed}>{body}</Pressable> : <View>{body}</View>;
}

/** 요금제처럼 몇 개 중 하나를 고르는 iOS 세그먼트 */
export function Segmented({ options, value, onChange }: {
  options: { key: string; label: string; sub?: string }[]; value: string; onChange: (key: string) => void;
}) {
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', padding: 2, borderRadius: 9, backgroundColor: '#EEEEEF' }}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => onChange(o.key)}
            style={[
              { flex: 1, minHeight: 44, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
              on && { backgroundColor: c.white, boxShadow: '0 3px 8px rgba(0,0,0,0.12)' },
            ]}
          >
            <Txt size={13} w={on ? 700 : 500}>{o.label}</Txt>
            {!!o.sub && <Txt size={11} lh={1.2} w={on ? 500 : 400} color={on ? c.orange : c.gray}>{o.sub}</Txt>}
          </Pressable>
        );
      })}
    </View>
  );
}

/** 주황 숫자 동그라미 */
export const NumberDot = ({ n, color = c.orange }: { n: number; color?: string }) => (
  <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
    <Txt size={12} w={700} lh={1.2} color={c.white}>{n}</Txt>
  </View>
);
