import { Pressable, View } from 'react-native';

import type { Auth } from '@/data/app';
import { c } from '@/theme';

import { Icon, Wordmark } from './Icon';
import { Sheet } from './Sheet';
import { TextBtn, Txt } from './ui';

function SocialButtons({ onPick }: { onPick: (a: Auth) => void }) {
  const items = [
    { id: 'kakao', label: '카카오로 시작하기', bg: '#FEE500', fg: '#191919' },
    { id: 'apple', label: 'Apple로 계속하기', bg: '#000000', fg: '#FFFFFF' },
  ] as const;
  return (
    <View style={{ gap: 10 }}>
      {items.map((b) => (
        <Pressable
          key={b.id} accessibilityRole="button" onPress={() => onPick(b.id)}
          style={({ pressed }) => ({
            height: 52, borderRadius: 26, backgroundColor: b.bg, opacity: pressed ? 0.7 : 1,
            flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
          })}
        >
          <Icon name={b.id} color={b.fg} />
          <Txt size={17} w={500} color={b.fg}>{b.label}</Txt>
        </Pressable>
      ))}
    </View>
  );
}

/** 분석 결과를 저장하려고 할 때 뜨는 로그인. TODO: 카카오, Apple 로그인 SDK 연결 */
export function LoginSheet({ open, onClose, onPick, allowGuest = true }: {
  open: boolean; onClose: () => void; onPick: (a: Auth) => void; allowGuest?: boolean;
}) {
  return (
    <Sheet open={open} onClose={onClose}>
      <View style={{ alignItems: 'center', gap: 18, marginBottom: 32 }}>
        <Wordmark width={72} />
        <Txt size={24} w={700} lh={1.3} center>{'아이들리와 구독 생활을\n시작해볼까요?'}</Txt>
      </View>
      <SocialButtons onPick={onPick} />
      {allowGuest && (
        <View style={{ alignItems: 'center', gap: 6, marginTop: 18 }}>
          <TextBtn label="로그인 없이 계속 쓰기" size={17} w={500} underline onPress={() => onPick('guest')} />
          <Txt size={13} color={c.gray} center>로그인하지 않으면 이 기기에만 저장돼요</Txt>
        </View>
      )}
    </Sheet>
  );
}
