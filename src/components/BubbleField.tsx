import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Platform, Pressable, View, type ImageSourcePropType, type HostInstance } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDecay, withDelay, withSpring, withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { pack, type Circle } from '@/lib/pack';
import { c } from '@/theme';

import { Icon } from './Icon';
import { Txt } from './ui';

export type BubbleItem = { id: string; label: string; d: number; logo?: ImageSourcePropType; on: boolean };

/** 고르기 전에는 이만큼 작다 */
const REST = 0.84;
/** 가장자리에서 이 거리 안으로 들어오면 작아지기 시작한다 */
const EDGE = 66;
const MOVE = { damping: 17, stiffness: 170, mass: 0.9 };

type Viewport = { w: SharedValue<number>; h: SharedValue<number>; x: SharedValue<number>; y: SharedValue<number> };

function Bubble({ item, at, view, enter, onPress, onFocus }: {
  item: BubbleItem; at: Circle; view: Viewport; enter: boolean; onPress: () => void; onFocus: () => void;
}) {
  const { d, label, logo, on } = item;
  const still = useReducedMotion();
  const x = useSharedValue(at.x);
  const y = useSharedValue(at.y);
  const size = useSharedValue(on ? 1 : REST);
  const press = useSharedValue(1);
  const born = useSharedValue(enter && !still ? 0 : 1);

  useEffect(() => {
    x.value = still ? at.x : withSpring(at.x, MOVE);
    y.value = still ? at.y : withSpring(at.y, MOVE);
    size.value = still ? (on ? 1 : REST) : withSpring(on ? 1 : REST, { damping: 12, stiffness: 210, mass: 0.8 });
  }, [at.x, at.y, on, still, x, y, size]);

  useEffect(() => {
    // 가운데부터 바깥으로 톡톡 나타난다
    born.value = withDelay(Math.hypot(at.x, at.y) * 0.9, withSpring(1, { damping: 13, stiffness: 160 }));
    // 처음 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const style = useAnimatedStyle(() => {
    const cx = view.w.value / 2 + view.x.value + x.value;
    const cy = view.h.value / 2 + view.y.value + y.value;
    const fromLeft = Math.min(cx, view.w.value - cx);
    const fromTop = Math.min(cy, view.h.value - cy);
    const kx = interpolate(fromLeft, [-60, 0, EDGE], [0.3, 0.6, 1], Extrapolation.CLAMP);
    const ky = interpolate(fromTop, [-40, 10, EDGE], [0.3, 0.6, 1], Extrapolation.CLAMP);
    const r = d / 2;
    // 작아진 만큼 안쪽으로 당겨 간격이 벌어지지 않게 한다
    const inX = (1 - kx) * r * 0.75 * (cx < view.w.value / 2 ? 1 : -1);
    const inY = (1 - ky) * r * 0.6 * (cy < view.h.value / 2 ? 1 : -1);
    return {
      opacity: interpolate(fromTop, [-20, 34], [0, 1], Extrapolation.CLAMP) * Math.min(1, born.value * 2),
      transform: [
        { translateX: cx - r + inX },
        { translateY: cy - r + inY },
        { scale: Math.min(kx, ky) * size.value * press.value * born.value },
      ],
    };
  });

  const logoSize = Math.round(d * 0.37);
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: d, height: d, zIndex: on ? 1 : 0 }, style]}>
      <Pressable
        accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked: on }}
        onPress={onPress} onFocus={onFocus}
        onPressIn={() => { press.value = withTiming(0.93, { duration: 90 }); }}
        onPressOut={() => { press.value = withSpring(1, { damping: 11, stiffness: 260 }); }}
        style={[{ width: d, height: d, borderRadius: d / 2, alignItems: 'center', backgroundColor: on ? '#FCE7DB' : c.card }, { outlineStyle: 'none' } as object]}
      >
        {logo ? (
          <Image source={logo} style={{ width: logoSize, height: logoSize, borderRadius: logoSize / 2, marginTop: d * 0.2 }} />
        ) : (
          <View style={{ width: logoSize, height: logoSize, borderRadius: logoSize / 2, marginTop: d * 0.2, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={14} w={700} color={c.gray}>{label.slice(0, 1)}</Txt>
          </View>
        )}
        <Txt allowFontScaling={false} size={14} w={on ? 700 : 500} color={on ? c.ink : c.ink2} numberOfLines={1} style={{ marginTop: d * 0.045, maxWidth: d - 8 }}>
          {label}
        </Txt>
        {on && (
          <View style={{ position: 'absolute', left: d * 0.75, top: d * 0.04, width: 24, height: 24, borderRadius: 12, backgroundColor: c.orange, borderWidth: 2, borderColor: c.white, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="check" color={c.white} />
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

/** 한 축에서 움직일 수 있는 범위. 끝에 있는 원도 작아지지 않는 자리까지 끌어올 수 있다 */
function rangeOf(min: number, max: number, length: number) {
  const pad = 22;
  return { lo: Math.min(0, length / 2 - pad - max), hi: Math.max(0, -length / 2 + pad - min) };
}

/**
 * 사방으로 밀어서 둘러보는 구독 버블판.
 * bottomInset은 아래에 떠 있는 버튼이 가리는 높이다.
 */
export function BubbleField({ items, focus, bottomInset, enter = true, onPress }: {
  items: BubbleItem[]; focus?: string | null; bottomInset: number; enter?: boolean; onPress: (id: string) => void;
}) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const w = useSharedValue(0);
  const h = useSharedValue(0);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const from = useSharedValue({ x: 0, y: 0 });
  const range = useSharedValue({ x: { lo: 0, hi: 0 }, y: { lo: 0, hi: 0 } });
  const area = useRef<HostInstance>(null);
  const dragging = useRef(false);

  const shape = items.map((i) => `${i.id}:${i.on ? i.d : i.d * REST}`).join();
  // 크기가 바뀔 때만 자리를 다시 잡는다
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const spots = useMemo(() => pack(items.map((i) => (i.on ? i.d : i.d * REST) / 2)), [shape]);
  const visibleH = Math.max(0, box.h - bottomInset);

  const limits = useMemo(() => ({
    x: rangeOf(Math.min(...spots.map((s) => s.x - s.r)), Math.max(...spots.map((s) => s.x + s.r)), box.w),
    y: rangeOf(Math.min(...spots.map((s) => s.y - s.r)), Math.max(...spots.map((s) => s.y + s.r)), visibleH),
  }), [spots, box.w, visibleH]);

  useEffect(() => {
    if (!box.w) return;
    const first = w.value === 0;
    w.value = box.w;
    h.value = first ? visibleH : withTiming(visibleH, { duration: 260 });
    range.value = limits;
  }, [box.w, visibleH, limits, w, h, range]);

  /** 가장자리에 걸친 원을 잘 보이는 자리로 데려온다 */
  const reveal = (id: string, animated = true) => {
    const i = items.findIndex((it) => it.id === id);
    if (i < 0 || !box.w) return;
    const { r, ...s } = spots[i];
    const fit = (p: number, at: number, length: number, lim: { lo: number; hi: number }) => {
      const room = Math.max(0, length / 2 - r - 22);
      const next = Math.min(Math.max(p, -room - at), room - at);
      return Math.min(Math.max(next, lim.lo), lim.hi);
    };
    const [nx, ny] = [fit(x.value, s.x, box.w, limits.x), fit(y.value, s.y, visibleH, limits.y)];
    x.value = animated ? withSpring(nx, MOVE) : nx;
    y.value = animated ? withSpring(ny, MOVE) : ny;
  };

  // 새로 고른 원이 커지거나 아래 요금제 칸이 열려도 가려지지 않게 한다
  useEffect(() => {
    if (focus) reveal(focus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus, shape, box.w, visibleH]);

  const setDragging = (v: boolean) => { dragging.current = v; };
  const pan = useMemo(() => Gesture.Pan().minDistance(7)
    .runOnJS(Platform.OS === 'web')
    .onStart(() => {
      'worklet';
      from.value = { x: x.value, y: y.value };
    })
    .onUpdate((e) => {
      'worklet';
      // 끝을 넘기면 고무줄처럼 덜 움직인다
      const soft = (v: number, l: { lo: number; hi: number }) => (v < l.lo ? l.lo + (v - l.lo) * 0.35 : v > l.hi ? l.hi + (v - l.hi) * 0.35 : v);
      x.value = soft(from.value.x + e.translationX, range.value.x);
      y.value = soft(from.value.y + e.translationY, range.value.y);
    })
    .onEnd((e) => {
      'worklet';
      const glide = (velocity: number, l: { lo: number; hi: number }) => withDecay({ velocity, deceleration: 0.9965, clamp: [l.lo, l.hi], rubberBandEffect: true, rubberBandFactor: 0.7 });
      x.value = glide(e.velocityX, range.value.x);
      y.value = glide(e.velocityY, range.value.y);
    }), [from, range, x, y]);

  // 웹: 마우스 휠과 트랙패드로도 움직이고, 끌다가 놓은 것을 누른 것으로 세지 않는다
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = area.current as unknown as HTMLElement | null;
    if (!el) return;
    const goal = { x: 0, y: 0, until: 0 };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = Date.now();
      if (now > goal.until) Object.assign(goal, { x: x.value, y: y.value });
      goal.until = now + 180;
      const { x: lx, y: ly } = range.value;
      const [dx, dy] = e.shiftKey && !e.deltaX ? [e.deltaY, 0] : [e.deltaX, e.deltaY];
      goal.x = Math.min(Math.max(goal.x - dx, lx.lo), lx.hi);
      goal.y = Math.min(Math.max(goal.y - dy, ly.lo), ly.hi);
      x.value = withTiming(goal.x, { duration: 160 });
      y.value = withTiming(goal.y, { duration: 160 });
    };
    let start: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => { start = { x: e.clientX, y: e.clientY }; setDragging(false); };
    const move = (e: PointerEvent) => { if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 7) setDragging(true); };
    const up = () => { start = null; };
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('pointerdown', down, true);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('pointerdown', down, true);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [range, x, y]);

  const view = { w, h, x, y };
  return (
    <GestureDetector gesture={pan}>
      <View
        ref={area} collapsable={false} style={[{ flex: 1, overflow: 'hidden' }, Platform.OS === 'web' && ({ cursor: 'grab' } as object)]}
        onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      >
        {box.w > 0 && items.map((item, i) => (
          <Bubble
            key={item.id} item={item} at={spots[i]} view={view} enter={enter}
            onPress={() => { if (!dragging.current) onPress(item.id); }}
            // 키보드로 옮겨 다닐 때만 따라간다. 누르는 중에 움직이면 손에서 벗어난다
            onFocus={() => { if (Platform.OS !== 'web' || (document.activeElement as HTMLElement | null)?.matches(':focus-visible')) reveal(item.id); }}
          />
        ))}
      </View>
    </GestureDetector>
  );
}
