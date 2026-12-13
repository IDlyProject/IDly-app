import { useId, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Line, Path, Rect } from 'react-native-svg';

import { AVERAGE_SPEND } from '@/data/services';
import { won } from '@/lib/format';
import { c } from '@/theme';

import { Txt } from './ui';

// 시안의 분포 곡선. 0원부터 15만원까지 같은 간격으로 놓인 높이값(0~120)
const CURVE = [
  0, 3.4, 9.8, 17.5, 25.9, 34.6, 43.4, 51.9, 60.1, 67.9, 75.2, 81.9, 88.1, 93.7, 98.7, 103.1, 106.9, 110.2, 113, 115.2,
  117, 118.4, 119.3, 119.8, 120, 119.8, 119.4, 118.6, 117.6, 116.4, 115, 113.3, 111.5, 109.6, 107.6, 105.4, 103.2, 100.8,
  98.4, 96, 93.5, 91, 88.5, 86, 83.4, 80.9, 78.4, 75.9, 73.4, 71, 68.6, 66.3, 63.9, 61.7, 59.4, 57.3, 55.1, 53.1, 51, 49.1, 47.2,
];
const MAX = 150000;
const BASE = 160; // 곡선 바닥의 y
const TOP = 26; // 곡선 위 글자 자리를 뺀 시작 y

/** 상위 몇 %인지. 임시 분포이며 실제 통계로 교체한다 */
function topPercent(v: number) {
  const table = [[0, 99], [20000, 88], [40000, 65], [54000, 46], [75000, 26], [92000, 15], [120000, 7], [MAX, 2]];
  const i = table.findIndex(([x]) => x >= v);
  if (i < 0) return 1;
  if (i === 0) return 99;
  const [[x0, y0], [x1, y1]] = [table[i - 1], table[i]];
  return Math.round(y0 + ((v - x0) / (x1 - x0)) * (y1 - y0));
}

export function SpendChart({ total }: { total: number }) {
  const [w, setW] = useState(0);
  const clip = useId().replace(/\W/g, '');
  const diff = total - AVERAGE_SPEND;
  const xOf = (v: number) => (Math.min(v, MAX) / MAX) * w;
  const yOf = (v: number) => {
    const t = (Math.min(v, MAX) / MAX) * (CURVE.length - 1);
    const i = Math.min(Math.floor(t), CURVE.length - 2);
    return BASE - (CURVE[i] + (CURVE[i + 1] - CURVE[i]) * (t - i));
  };
  const line = CURVE.map((h, i) => `${i ? 'L' : 'M'}${((i / (CURVE.length - 1)) * w).toFixed(1)} ${(BASE - h).toFixed(1)}`).join('');
  const area = `${line}V${BASE}H0Z`;
  const me = xOf(total);
  const avg = xOf(AVERAGE_SPEND);
  const above = total >= AVERAGE_SPEND;
  const percent = topPercent(total);

  return (
    <View style={{ backgroundColor: c.card, borderRadius: 20, padding: 20, paddingBottom: 18 }}>
      <Txt size={13} w={500} color={c.gray}>평균보다</Txt>
      {diff === 0 ? (
        <Txt size={24} w={700}>딱 평균만큼 내요</Txt>
      ) : (
        <Txt size={24} w={700}>
          매달 <Txt size={24} w={700} color={c.orange}>{won(Math.abs(diff))}</Txt> {above ? '더 내요' : '덜 내요'}
        </Txt>
      )}
      <Txt size={13} color={c.gray} style={{ marginTop: 4 }}>
        {above ? `구독료를 많이 내는 편으로 상위 ${percent}%예요` : '다른 사람들보다 구독료를 적게 내는 편이에요'}
      </Txt>

      <View
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
        accessibilityLabel={`평균은 ${won(AVERAGE_SPEND)}, 나는 ${won(total)}`}
        style={{ height: BASE + 4, marginTop: 4 }}
      >
        {w > 0 && (
          <>
            <Svg width={w} height={BASE + 4}>
              <Defs><ClipPath id={clip}><Rect x={above ? me : 0} y={0} width={above ? Math.max(w - me, 0) : me} height={BASE} /></ClipPath></Defs>
              <Line x1={0} x2={w} y1={BASE} y2={BASE} stroke={c.gray4} strokeWidth={0.5} />
              <Path d={area} fill="#8E8E93" fillOpacity={0.12} />
              <G clipPath={`url(#${clip})`}><Path d={area} fill={c.orange} fillOpacity={0.18} /></G>
              <Path d={line} stroke="#8E8E93" strokeWidth={2} strokeLinecap="round" fill="none" />
              <Line x1={avg} x2={avg} y1={TOP} y2={BASE} stroke={c.ink} strokeDasharray="3 3" />
              <Line x1={me} x2={me} y1={yOf(total)} y2={BASE} stroke={c.orange} strokeWidth={1.5} />
              <Circle cx={me} cy={yOf(total)} r={6} fill={c.orange} stroke={c.card} strokeWidth={2.5} />
            </Svg>
            {/* 내 위치 글자와 겹치지 않게 평균 글자는 반대쪽에 둔다 */}
            <View style={{ position: 'absolute', top: TOP - 2, ...(above ? { right: w - avg + 6 } : { left: avg + 6 }) }}>
              <Txt size={11} w={500} color={c.ink}>평균 {won(AVERAGE_SPEND)}</Txt>
            </View>
            <View
              style={{
                position: 'absolute', top: yOf(total) - 34, backgroundColor: c.orange, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4,
                ...(above ? { left: Math.min(Math.max(me - 37, avg + 4), w - 78) } : { left: Math.max(Math.min(me - 37, avg - 82), 0) }),
              }}
            >
              <Txt size={11} w={700} color={c.white}>나 {won(total)}</Txt>
            </View>
          </>
        )}
      </View>
      <View style={{ height: 16 }}>
        {w > 0 && [['0원', 0], ['5만', 50000], ['10만', 100000], ['15만+', MAX]].map(([label, v]) => (
          <View key={label} style={{ position: 'absolute', top: 4, width: 40, left: Math.min(Math.max(xOf(v as number) - 20, 0), w - 40) }}>
            <Txt size={11} color={c.gray} style={{ textAlign: v === 0 ? 'left' : v === MAX ? 'right' : 'center' }}>{label}</Txt>
          </View>
        ))}
      </View>
    </View>
  );
}
