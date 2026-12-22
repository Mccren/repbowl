import { useState } from 'react';
import { Modal, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Btn, Card, Chip, H2, Header, Muted, Row, Screen, Stepper, Toggle, s } from '../../components/ui';
import { HomeModulesEditor } from '../../components/HomeModulesEditor';
import { remindersSupported } from '../../lib/reminders';
import { storageLabel, useStore } from '../../lib/store';
import { C } from '../../lib/theme';
import { HOLIDAYS, HOLIDAY_PREVIEW_AUTO } from '../../lib/holidays';
import { ReminderKey } from '../../lib/types';
import { pad2 } from '../../lib/util';
import { playCue, setSoundEnabled, unlockAudio } from '../../lib/sound';
import { buildCsv, exportFileName, saveCsv } from '../../lib/exportCsv';

export default function Settings() {
  const { t, settings, setSettings } = useStore();
  const [consent, setConsent] = useState(false);
  const { plans, sessions, logs, lang } = useStore();
  const [exportMsg, setExportMsg] = useState('');
  const doExport = async () => {
    const f = exportFileName();
    const ok = await saveCsv(f, buildCsv({ plans, sessions, logs, settings }, lang));
    setExportMsg(ok ? t('export_done', { f }) : t('export_fail'));
  };
  const setRem = (k: ReminderKey, patch: Partial<(typeof settings.reminders)[ReminderKey]>) =>
    setSettings({ reminders: { ...settings.reminders, [k]: { ...settings.reminders[k], ...patch } } });

  return (
    <Screen>
      <Header title={t('settings')} />

      <Card>
        <H2>{t('language')}</H2>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          <Chip label={t('lang_system')} on={settings.lang === 'system'} onPress={() => setSettings({ lang: 'system' })} />
          <Chip label="简体中文" on={settings.lang === 'zh'} onPress={() => setSettings({ lang: 'zh' })} />
          <Chip label="English" on={settings.lang === 'en'} onPress={() => setSettings({ lang: 'en' })} />
        </View>
      </Card>

      <Card>
        <H2>{t('holiday_theme')}</H2>
        <Row label={t('holiday_theme')} desc={t('holiday_theme_desc')} right={
          <Toggle value={settings.holidayTheme !== false} onChange={(v) => setSettings({ holidayTheme: v, holidayPreview: v ? (settings.holidayPreview ?? 'auto') : 'auto' })} />
        } />
        {settings.holidayTheme !== false ? (
          <View style={{ marginTop: 8 }}>
            <Text style={s.rowLabel}>{t('holiday_preview')}</Text>
            <Muted style={{ fontSize: 12, marginTop: 4 }}>{t('holiday_preview_desc')}</Muted>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
              <Chip label={t('holiday_auto')} on={(settings.holidayPreview ?? 'auto') === HOLIDAY_PREVIEW_AUTO} onPress={() => setSettings({ holidayPreview: 'auto' })} />
              {HOLIDAYS.map((h) => (
                <Chip key={h.id} label={`${h.emoji} ${t(`holiday_name_${h.id}`)}`} on={settings.holidayPreview === h.id} onPress={() => setSettings({ holidayPreview: h.id })} />
              ))}
            </View>
          </View>
        ) : null}
      </Card>

      <Card>
        <H2>{t('ai')}</H2>
        <Row label={t('ai_toggle')} desc={t('ai_desc')} right={
          <Toggle value={settings.aiEnabled} onChange={(v) => (v && !settings.aiConsentAt ? setConsent(true) : setSettings({ aiEnabled: v }))} />
        } />
        <Muted style={{ fontSize: 12, marginTop: 8 }}>{t('ai_stub')}</Muted>
      </Card>

      <Card>
        <Row label={t('sound')} desc={t('sound_desc')} right={
          <Toggle value={settings.timerSound !== false} onChange={(v) => { setSettings({ timerSound: v }); if (v) { setSoundEnabled(true); unlockAudio(); playCue('restDone', true); } }} />
        } />
      </Card>

      <Card>
        <H2>{t('reminders')}</H2>
        {(['workout', 'meal', 'water'] as ReminderKey[]).map((k) => {
          const r = settings.reminders[k];
          return (
            <View key={k} style={[s.row, { flexDirection: 'column', alignItems: 'stretch', gap: 8 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={[s.rowLabel, { flex: 1 }]}>{t(`rem_${k}`)}  <Text style={{ color: r.on ? C.brand : C.muted, fontWeight: '800' }}>{pad2(r.hour)}:{pad2(r.minute)}</Text></Text>
                <Toggle value={r.on} onChange={(on) => setRem(k, { on })} />
              </View>
              {r.on ? (
                <View style={{ flexDirection: 'row', gap: 24 }}>
                  <Stepper label={t('hour')} value={r.hour} onChange={(h) => setRem(k, { hour: (h + 24) % 24 })} />
                  <Stepper label={t('minute')} value={r.minute} step={15} onChange={(m) => setRem(k, { minute: ((m % 60) + 60) % 60 })} />
                </View>
              ) : null}
            </View>
          );
        })}
        {!remindersSupported ? <Muted style={{ fontSize: 12, marginTop: 8 }}>{t('rem_web')}</Muted> : null}
      </Card>

      <Card>
        <H2>{t('home_modules')}</H2>
        <HomeModulesEditor />
      </Card>

      <Card>
        <H2>{t('goals')}</H2>
        <View style={{ flexDirection: 'row', gap: 24, marginTop: 10 }}>
          <Stepper label={t('kcal_goal')} value={settings.kcalGoal} step={50} min={800} onChange={(v) => setSettings({ kcalGoal: v })} />
          <Stepper label={t('water_goal')} value={settings.waterGoal} min={1} onChange={(v) => setSettings({ waterGoal: Math.min(12, v) })} />
        </View>
      </Card>

      <Card>
        <Row label={t('pro_page')} right={<Text style={{ color: C.brand, fontWeight: '800' }}>›</Text>} onPress={() => router.push('/pro')} />
        <Row label={t('health')} desc={t('health_desc')} right={<Toggle value={false} onChange={() => {}} disabled />} />
        <Row label={t('export')} desc={exportMsg || t('export_desc_ok')} right={<Btn small kind="soft" title={t('export_btn')} onPress={doExport} />} onPress={doExport} />
        <View style={{ paddingTop: 12 }}>
          <Text style={s.rowLabel}>{t('privacy')}</Text>
          <Muted style={{ fontSize: 13, marginTop: 4 }}>{t('privacy_body')}</Muted>
        </View>
        <Muted style={{ fontSize: 12, marginTop: 12 }}>{t('version')} {Constants.expoConfig?.version ?? '0.1.0'} · {t('storage')}: {storageLabel}</Muted>
      </Card>

      <Modal visible={consent} transparent animationType="fade" onRequestClose={() => setConsent(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 24 }}>
          <Card style={{ gap: 12 }}>
            <H2>{t('ai_consent_title')}</H2>
            <Text style={{ color: C.ink, lineHeight: 21 }}>{t('ai_consent_body')}</Text>
            <Btn title={t('agree')} onPress={() => { setSettings({ aiEnabled: true, aiConsentAt: Date.now() }); setConsent(false); }} />
            <Btn kind="ghost" title={t('cancel')} onPress={() => setConsent(false)} />
          </Card>
        </View>
      </Modal>
    </Screen>
  );
}
