import { removeLocalFile } from '@/storage/local-files';
import { Reminder } from '@/types/reminder';

export function createReminderRecord(reminder: Omit<Reminder, 'id'> & { id?: string }): Reminder {
  return { ...reminder, id: reminder.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` };
}

export function updateReminderRecord(reminders: Reminder[], updated: Reminder) {
  return reminders.map((reminder) => reminder.id === updated.id ? updated : reminder);
}

export async function deleteReminderRecord(reminders: Reminder[], id: string) {
  const deleted = reminders.find((reminder) => reminder.id === id);
  await Promise.all((deleted?.attachments ?? []).map((attachment) => removeLocalFile(attachment.uri)));
  return reminders.filter((reminder) => reminder.id !== id);
}

export function reviveReminderDates(reminders: Reminder[]) {
  return reminders.map((reminder) => ({ ...reminder, date: new Date(reminder.date) }));
}
