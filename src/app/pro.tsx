
import { Text, View } from 'react-native';
import { BackHeader } from '../components/BackHeader';
import { Btn, Card, H2, Muted, Screen } from '../components/ui';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';

// Placeholder only: no StoreKit / IAP / RevenueCat logic yet.
export default function Pro() {
  const { t } = useStore();
  const tiers = [
    { k: 'monthly', price: 'US$2.99', unit: t('per_month') },
    { k: 'yearly', price: 'US$19.99', unit: t('per_year') },
    { k: 'lifetime', price: 'US$49.99', unit: t('once') },
  ];
  return (
    <Screen>
      <BackHeader title={t('pro_page')} />
      <View>
        <Text style={{ fontSize: 24, fontWeight: '800', color: C.ink }}>{t('pro_title')}</Text>
        <Muted style={{ marginTop: 6 }}>{t('pro_sub')}</Muted>
      </View>
      <Card style={{ borderWidth: 2, borderColor: C.brand2 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <H2>{t('free')}</H2>
          <Text style={{ fontWeight: '800', color: C.brand }}>{t('free_price')}</Text>
        </View>
        <Muted style={{ marginTop: 6 }}>{t('free_items')}</Muted>
      </Card>
      <Card>
        <H2>Pro</H2>
        <Muted style={{ marginTop: 4 }}>{t('pro_items')}</Muted>
        <View style={{ gap: 10, marginTop: 12 }}>
          {tiers.map((x) => (
            <View key={x.k} style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 14 }}>
              <Text style={{ flex: 1, fontWeight: '700', color: C.ink }}>{t(x.k)}</Text>
              <Text style={{ fontSize: 18, fontWeight: '800', color: C.ink }}>{x.price}</Text>
              <Text style={{ color: C.muted }}> {x.unit}</Text>
            </View>
          ))}
        </View>
        <Btn style={{ marginTop: 14 }} title={t('coming_soon')} disabled />
        <Btn style={{ marginTop: 8 }} kind="ghost" title={t('restore')} disabled />
      </Card>
      <Muted>{t('how_cancel')}</Muted>
      <Muted style={{ fontSize: 12 }}>{t('price_note')}</Muted>
    </Screen>
  );
}
