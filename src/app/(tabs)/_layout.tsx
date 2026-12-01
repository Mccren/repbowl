
import { Platform, Text } from 'react-native';
import { Tabs } from 'expo-router/js-tabs';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';

const icon = (e: string) => ({ focused }: { focused: boolean }) => <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.6 }}>{e}</Text>;

export default function TabsLayout() {
  const { t } = useStore();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.brand,
        tabBarInactiveTintColor: C.muted,
        tabBarLabelStyle: { fontWeight: '700', fontSize: 11, lineHeight: 16 },
        tabBarStyle: { backgroundColor: '#fff', borderTopColor: C.line, ...(Platform.OS === 'web' ? { height: 70, paddingBottom: 10, paddingTop: 6 } : null) },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tab_home'), tabBarIcon: icon('🏠') }} />
      <Tabs.Screen name="plans" options={{ title: t('tab_plans'), tabBarIcon: icon('📋') }} />
      <Tabs.Screen name="workout" options={{ title: t('tab_workout'), tabBarIcon: icon('⏱️') }} />
      <Tabs.Screen name="food" options={{ title: t('tab_food'), tabBarIcon: icon('🍱') }} />
      <Tabs.Screen name="settings" options={{ title: t('tab_settings'), tabBarIcon: icon('⚙️') }} />
    </Tabs>
  );
}
