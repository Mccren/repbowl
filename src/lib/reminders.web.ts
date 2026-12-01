import { Lang, Reminder, ReminderKey } from './types';
// Local notifications are phone-only; the web preview just stores the settings.
export const remindersSupported = false;
export async function ensurePermission() { return false; }
export async function syncReminders(_r: Record<ReminderKey, Reminder>, _l: Lang) {}
