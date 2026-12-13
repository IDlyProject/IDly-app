import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Btn, Footer, NavBar, Txt } from '@/components/ui';
import { useApp } from '@/data/app';
import { c, GUTTER } from '@/theme';

const ARC = 2 * Math.PI * 70;

/** 07-2 메일 읽는 중. 화면을 나가도 계속 진행된다 */
export default function Scan() {
  const scan = useApp((s) => s.scan);
  const subs = useApp((s) => s.subs);
  const { bottom } = useSafeAreaInsets();
  const p = scan.read / scan.total;

  useEffect(() => {
    if (scan.status !== 'done') return;
    const t = setTimeout(() => router.replace('/mail/found'), 700);
    return () => clearTimeout(t);
  }, [scan.status]);

  if (scan.status === 'idle') return <Redirect href="/mail/connect" />;

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  const known = subs.find((s) => s.price != null);
  const chips = [
    known && `${known.name} 결제 메일 찾았어요`,
    !subs.some((s) => s.id === 'tving') && '티빙 무료 체험이 정기결제로 바뀌었어요',
    !subs.some((s) => s.id === 'melon') && '멜론 결제일 5일 확인',
  ].filter((x, i) => !!x && p > 0.15 + i * 0.22) as string[];

  return (
    <View style={{ flex: 1, backgroundColor: c.white }}>
      <NavBar onBack={leave} step={2} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: GUTTER, paddingBottom: 120 + bottom }}>
        <Svg width={160} height={160} viewBox="0 0 160 160" fill="none">
          <Circle cx={80} cy={80} r={70} stroke={c.orange} strokeOpacity={0.12} strokeWidth={10} />
          <Circle cx={80} cy={80} r={70} stroke={c.orange} strokeWidth={10} strokeLinecap="round" strokeDasharray={`${ARC * p} ${ARC}`} transform="rotate(-90 80 80)" />
          <Rect x={52} y={58} width={56} height={44} rx={8} stroke={c.orange} strokeWidth={5} />
          <Path d="M55 62L80 82L105 62" stroke={c.orange} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
        <Txt size={26} w={700} lh={1.3} center style={{ marginTop: 28 }} accessibilityLiveRegion="polite">
          {scan.status === 'done' ? '메일을 다 읽었어요' : '메일을 읽고 있어요'}
        </Txt>
        <View style={{ width: 240, height: 6, borderRadius: 3, backgroundColor: c.track, marginTop: 16 }}>
          <View style={{ width: `${p * 100}%`, height: 6, borderRadius: 3, backgroundColor: c.orange }} />
        </View>
        <Txt size={14} color={c.ink2} center style={{ marginTop: 12 }}>
          결제 메일 {scan.total.toLocaleString()}통 중 {scan.read.toLocaleString()}통 확인했어요
        </Txt>
        <View style={{ height: 112, alignItems: 'center', marginTop: 24, gap: 8 }}>
          {chips.map((t) => (
            <View key={t} style={{ borderRadius: 16, backgroundColor: c.card, paddingHorizontal: 12, paddingVertical: 7 }}>
              <Txt size={13}>{t}</Txt>
            </View>
          ))}
        </View>
      </View>
      <Footer>
        <Txt size={13} color={c.gray} center style={{ marginBottom: 6 }}>다른 화면에 가 있어도 계속 찾고 있을게요</Txt>
        <Btn kind="gray" label="다른 화면 보기" onPress={leave} />
      </Footer>
    </View>
  );
}
