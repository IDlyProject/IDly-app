import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { c } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Txt } from './ui';

const tabs: Record<string, { label: string; icon: IconName }> = {
  home: { label: '홈', icon: 'home' },
  accounts: { label: '내 계정', icon: 'accounts' },
  store: { label: '스토어', icon: 'store' },
  tasks: { label: '맡기기', icon: 'tasks' },
};

const BAR = 62;

/** 떠 있는 탭 바가 차지하는 높이. 화면 아래 여백에 쓴다 */
export function useTabBarSpace() {
  const { bottom } = useSafeAreaInsets();
  return BAR + Math.max(bottom - 6, 16);
}

export function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const b = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  return open;
}

export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const space = useTabBarSpace();
  if (useKeyboardOpen()) return null;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: space + 30 }}>
      <LinearGradient pointerEvents="none" colors={['rgba(255,255,255,0)', '#FFFFFF', '#FFFFFF']} locations={[0, 0.6, 1]} style={StyleSheet.absoluteFill} />
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: space - BAR, height: BAR, borderRadius: 31, boxShadow: '0 6px 24px rgba(0,0,0,0.10)' }}>
        <View style={{ flex: 1, borderRadius: 31, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.05)' }}>
          <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFill} />
          <View accessibilityRole="tablist" style={{ flex: 1, flexDirection: 'row', padding: 4, gap: 2, backgroundColor: 'rgba(255,255,255,0.88)' }}>
            {state.routes.map((route, i) => {
              const tab = tabs[route.name];
              if (!tab) return null;
              const on = state.index === i;
              return (
                <Pressable
                  key={route.key} accessibilityRole="tab" accessibilityState={{ selected: on }}
                  onPress={() => {
                    const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                    if (!on && !e.defaultPrevented) navigateToTab(route.key);
                  }}
                  style={{ flex: 1, borderRadius: 27, alignItems: 'center', justifyContent: 'center', gap: 1, backgroundColor: on ? c.fill : undefined }}
                >
                  <Icon name={tab.icon} color={on ? c.orange : c.ink2} />
                  <Txt size={10} w={on ? 700 : 500} color={on ? c.orange : c.ink2}>{tab.label}</Txt>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}
