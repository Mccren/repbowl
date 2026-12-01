// Local reminders with expo-notifications. Nothing leaves the phone.
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Lang, Reminder, ReminderKey } from './types';
import { t } from './i18n';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export const remindersSupported = true;

export async function ensurePermission(): Promise<boolean> {
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

/** Cancel everything we scheduled, then schedule one daily notification per enabled reminder. */
export async function syncReminders(reminders: Record<ReminderKey, Reminder>, lang: Lang) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const enabled = (Object.keys(reminders) as ReminderKey[]).filter((k) => reminders[k].on);
  if (!enabled.length) return;
  if (!(await ensurePermission())) return;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  for (const k of enabled) {
    const r = reminders[k];
    await Notifications.scheduleNotificationAsync({
      content: { title: 'RepBowl · 一碗练', body: t(lang, `remind_body_${k}`) },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: r.hour, minute: r.minute, channelId: 'reminders' },
    });
  }
}
