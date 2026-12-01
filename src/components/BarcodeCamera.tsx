import { useRef } from 'react';
import { Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Btn } from './ui';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';

export function BarcodeCamera({ onCode }: { onCode: (code: string) => void }) {
  const { t } = useStore();
  const [perm, request] = useCameraPermissions();
  const last = useRef('');
  if (!perm) return null;
  if (!perm.granted)
    return (
      <View style={{ gap: 10, padding: 12, alignItems: 'flex-start' }}>
        <Text style={{ color: C.muted }}>{t('cam_denied')}</Text>
        {perm.canAskAgain ? <Btn small kind="soft" title={t('cam_allow')} onPress={request} /> : null}
      </View>
    );
  return (
    <View style={{ height: 260, borderRadius: 16, overflow: 'hidden', backgroundColor: '#000' }}>
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
        onBarcodeScanned={({ data }) => {
          if (data && data !== last.current) {
            last.current = data;
            onCode(data);
          }
        }}
      />
      <View pointerEvents="none" style={{ position: 'absolute', left: '12%', right: '12%', top: '30%', bottom: '30%', borderWidth: 3, borderColor: C.brand2, borderRadius: 12 }} />
      <Text style={{ position: 'absolute', bottom: 10, alignSelf: 'center', color: '#fff', fontWeight: '600' }}>{t('scan_hint')}</Text>
    </View>
  );
}
