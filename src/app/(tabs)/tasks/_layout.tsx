import { Stack } from 'expo-router';

import { c } from '@/theme';

export const unstable_settings = { anchor: 'index' };

export default function TasksLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.white } }} />;
}
