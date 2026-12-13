import { router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Wordmark } from '@/components/Icon';
import { Txt } from '@/components/ui';
import { useApp } from '@/data/app';
import { c } from '@/theme';

/** 00 스플래시 */
export default function Splash() {
  const { bottom } = useSafeAreaInsets();
  useEffect(() => {
    const t = setTimeout(() => router.replace(useApp.getState().onboarded ? '/home' : '/pick'), 1100);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.white }}>
      <Wordmark width={141} />
      <Txt color={c.gray} style={{ marginTop: 18 }}>구독을 가장 싸게 쓰는 방법</Txt>
      <Txt size={12} color="#B7B9BF" style={{ position: 'absolute', bottom: bottom + 8 }}>© 2026 IDly</Txt>
    </View>
  );
}
