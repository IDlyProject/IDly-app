import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AgentSheet } from '@/components/AgentSheet';
import { useApp } from '@/data/app';
import { c } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'Pretendard-Regular': require('@assets/fonts/Pretendard-Regular.otf'),
    'Pretendard-Medium': require('@assets/fonts/Pretendard-Medium.otf'),
    'Pretendard-Bold': require('@assets/fonts/Pretendard-Bold.otf'),
  });
  const [hydrated, setHydrated] = useState(() => useApp.persist.hasHydrated());
  useEffect(() => useApp.persist.onFinishHydration(() => setHydrated(true)), []);

  const ready = (fontsLoaded || !!fontError) && hydrated;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {/* 웹에서는 휴대폰 폭으로 가운데에 보여준다 */}
      <View style={{ flex: 1, backgroundColor: c.white, ...(Platform.OS === 'web' && { width: '100%', maxWidth: 430, alignSelf: 'center', overflow: 'hidden' }) }}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.white } }}>
          <Stack.Screen name="index" options={{ animation: 'fade' }} />
          <Stack.Screen name="pick" options={{ animation: 'fade' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade', gestureEnabled: false }} />
        </Stack>
        <AgentSheet />
      </View>
    </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
