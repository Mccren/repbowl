
import { BackHeader } from '../components/BackHeader';
import { Card, Screen } from '../components/ui';
import { HomeModulesEditor } from '../components/HomeModulesEditor';
import { useStore } from '../lib/store';

export default function HomeEdit() {
  const { t } = useStore();
  return (
    <Screen>
      <BackHeader title={t('home_edit')} />
      <Card><HomeModulesEditor /></Card>
    </Screen>
  );
}
