
import { Text, View } from 'react-native';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';

export function BarcodeCamera(_: { onCode: (code: string) => void }) {
  const { t } = useStore();
  return (
    <View style={{ height: 150, borderRadius: 16, backgroundColor: '#14201d', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <Text style={{ fontSize: 34 }}>▦</Text>
      <Text style={{ color: '#cfe9e5', textAlign: 'center', marginTop: 6 }}>{t('cam_web')}</Text>
      <View style={{ position: 'absolute', left: 30, right: 30, top: 20, bottom: 20, borderWidth: 2, borderColor: C.brand2, borderRadius: 12, opacity: 0.5 }} />
    </View>
  );
}
