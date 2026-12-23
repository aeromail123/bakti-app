import { Stack } from 'expo-router';

import { colors } from '@/constants/theme';

export default function Layout() {
  return <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: colors.cream } }} />;
}
