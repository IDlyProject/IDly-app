import { BlurView } from 'expo-blur';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { c, GUTTER } from '@/theme';

import { CloseBtn } from './ui';

const AnimatedBlur = Animated.createAnimatedComponent(BlurView);

/** 아래에서 올라오는 시트. 뒤 화면은 어둡게 덮지 않고 흐리게만 한다 */
export function Sheet({ open, onClose, children, closeButton = true }: {
  open: boolean; onClose: () => void; children: ReactNode; closeButton?: boolean;
}) {
  const { bottom } = useSafeAreaInsets();
  const [p] = useState(() => new Animated.Value(0));
  // 흐림 세기는 네이티브 드라이버로 움직일 수 없어 따로 둔다
  const [blur] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!open) return;
    p.setValue(0);
    blur.setValue(0);
    Animated.timing(blur, { toValue: 45, duration: 280, useNativeDriver: false }).start();
    Animated.timing(p, { toValue: 1, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
  }, [open, p, blur]);

  return (
    <Modal visible={open} transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <AnimatedBlur intensity={blur} tint="light" style={StyleSheet.absoluteFill} />
      <Pressable accessibilityLabel="닫기" onPress={onClose} style={StyleSheet.absoluteFill} />
      <KeyboardAvoidingView behavior="padding" pointerEvents="box-none" style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center' }}>
        <Animated.View
          style={{
            width: '100%', maxWidth: Platform.OS === 'web' ? 430 : undefined, backgroundColor: c.white,
            borderTopLeftRadius: 34, borderTopRightRadius: 34, boxShadow: '0 -6px 40px rgba(0,0,0,0.14)',
            paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: Math.max(bottom, 20) + 8,
            transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [500, 0] }) }],
          }}
        >
          <View style={{ alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: c.gray4, marginBottom: 23 }} />
          {children}
          {closeButton && <View style={{ position: 'absolute', top: 20, right: 16 }}><CloseBtn onPress={onClose} /></View>}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
