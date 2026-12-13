import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/TabBar';
import { useApp } from '@/data/app';
import { c } from '@/theme';

export default function TabsLayout() {
  const onboarded = useApp((s) => s.onboarded);
  if (!onboarded) return <Redirect href="/pick" />;
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.white } }}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="accounts" />
      <Tabs.Screen name="store" />
      <Tabs.Screen name="tasks" />
    </Tabs>
  );
}
