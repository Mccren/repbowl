
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { LangToggle } from './ui';

export function BackHeader({ title }: { title: string }) {
  const { t } = useStore();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
      <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} hitSlop={10} style={{ paddingVertical: 6, paddingRight: 6 }}>
        <Text style={{ color: C.brand, fontWeight: '800', fontSize: 16 }}>‹ {t('back')}</Text>
      </Pressable>
      <Text style={{ flex: 1, fontSize: 20, fontWeight: '800', color: C.ink }} numberOfLines={1}>{title}</Text>
      <LangToggle />
    </View>
  );
}
