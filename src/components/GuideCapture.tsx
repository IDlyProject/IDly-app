import { View } from 'react-native';

import type { El, Guide } from '@/data/mail';
import { c } from '@/theme';

import { Icon } from './Icon';
import { Txt } from './ui';

const T = ({ s, size = 10, w = 500, color = c.black }: { s: string; size?: number; w?: 400 | 500 | 700; color?: string }) => (
  <Txt allowFontScaling={false} numberOfLines={1} size={size} w={w} color={color}>{s}</Txt>
);

const line = { position: 'absolute', left: 14, right: 14, height: 30, borderRadius: 8, backgroundColor: '#F7F7F9', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 } as const;

function Draw({ el }: { el: El }) {
  switch (el.k) {
    case 'text':
      return (
        <View style={{ position: 'absolute', left: el.x, top: el.y, ...(el.underline && { borderBottomWidth: 2, paddingBottom: 2 }) }}>
          <T s={el.s} size={el.size} w={el.w ?? 400} color={el.color} />
        </View>
      );
    case 'block':
      return <View style={{ position: 'absolute', left: el.x, top: el.y, width: el.w, height: el.h, borderRadius: 6, backgroundColor: c.card }} />;
    case 'row':
      return (
        <View style={[line, { top: el.y }]}>
          <T s={el.label} />
          {el.right && <T s={el.right} size={9} w={400} color={c.gray} />}
          {el.on && (
            <View style={{ width: 28, height: 16, borderRadius: 8, backgroundColor: '#34C759', padding: 2, alignItems: 'flex-end' }}>
              <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: c.white }} />
            </View>
          )}
        </View>
      );
    case 'radio':
      return (
        <View style={[line, { top: el.y, justifyContent: 'flex-start', gap: 4 }]}>
          <View style={{ width: 80 }}><T s={el.label} /></View>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: el.color }} />
          <View style={{ width: 34 }}><T s="사용함" size={9} w={400} color={c.ink2} /></View>
          <View style={{ width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: c.gray3 }} />
          <T s="사용 안 함" size={9} w={400} color={c.ink2} />
        </View>
      );
    case 'save':
      return (
        <View style={{ position: 'absolute', right: 14, top: el.y, width: 80, height: 26, borderRadius: 6, backgroundColor: el.bg, alignItems: 'center', justifyContent: 'center' }}>
          <T s="저장" w={700} color={el.color} />
        </View>
      );
    case 'search':
      return (
        <View style={[line, { top: el.y, borderRadius: 15, backgroundColor: c.card, justifyContent: 'flex-start', gap: 6 }]}>
          <Icon name="search" size={13} color={c.gray} />
          <T s={el.label} size={11} />
        </View>
      );
    case 'popup':
      return (
        <View style={{ position: 'absolute', left: 14, right: 14, top: el.y, height: 98, borderRadius: 12, backgroundColor: c.white, paddingHorizontal: 12, paddingTop: 10, gap: 6, boxShadow: '0 6px 20px rgba(0,0,0,0.14)' }}>
          <T s={el.title} color={c.ink2} />
          <View style={{ height: 34, borderRadius: 8, borderWidth: 2, borderColor: c.orange, backgroundColor: '#FFF6EF', justifyContent: 'center', paddingHorizontal: 10 }}>
            <T s={el.code} size={13} w={700} />
          </View>
          <T s={el.note} size={9} w={400} color={c.gray} />
        </View>
      );
    case 'focus':
      return <View style={{ position: 'absolute', left: el.x, top: el.y, width: el.w, height: el.h, borderRadius: 10, borderWidth: 2, borderColor: c.orange, backgroundColor: c.orange6 }} />;
    case 'tap':
      return <View style={{ position: 'absolute', left: el.x, top: el.y, width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: c.white, backgroundColor: 'rgba(242,106,27,0.4)' }} />;
  }
}

/** 설정 화면을 흉내 낸 안내 그림 */
export function GuideCapture({ guide }: { guide: Guide }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 240, height: 250, borderRadius: 16, backgroundColor: c.white, overflow: 'hidden' }}>
      <View style={{ height: 30, backgroundColor: '#E9E9EE', justifyContent: 'center', paddingHorizontal: 25 }}>
        <View style={{ height: 18, borderRadius: 9, backgroundColor: c.white, justifyContent: 'center', paddingHorizontal: 10 }}>
          <T s={guide.url} size={9} w={400} color={c.gray} />
        </View>
      </View>
      {guide.brand && (
        <View style={{ height: 30, backgroundColor: guide.brand.bg, justifyContent: 'center', paddingHorizontal: 14 }}>
          <T s={guide.brand.name} size={11} w={700} color={guide.brand.color} />
        </View>
      )}
      {!!guide.heading && <View style={{ position: 'absolute', left: 14, top: 69 }}><T s={guide.heading} size={13} w={700} /></View>}
      {guide.els.map((el, i) => <Draw key={i} el={el} />)}
    </View>
  );
}
