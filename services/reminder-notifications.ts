import { Alert, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { Reminder } from '@/types/reminder';

const SOUND_CHANNEL_ID = 'reminders-sound';
const SILENT_CHANNEL_ID = 'reminders-silent';
const alertOffsets: Record<string, number> = {
  'Na hora': 0,
  '5 min antes': 5,
  '5 minutos antes': 5,
  '15 min antes': 15,
  '15 minutos antes': 15,
  '1 hora antes': 60,
};

type ScheduledReminder = Notifications.NotificationRequest;
type PermissionStatusFields = {
  status: string;
  ios?: { status: Notifications.IosAuthorizationStatus };
};

function reminderData(request: Notifications.NotificationRequest) {
  return request.content.data as { reminderId?: unknown; reminderFingerprint?: unknown } | undefined;
}

export async function configureReminderNotificationChannels() {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(SOUND_CHANNEL_ID, {
    name: 'Lembretes com som',
    description: 'Avisos sonoros dos lembretes.',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
    vibrationPattern: [0, 250, 150, 250],
  });
  await Notifications.setNotificationChannelAsync(SILENT_CHANNEL_ID, {
    name: 'Lembretes silenciosos',
    description: 'Avisos visuais sem som.',
    importance: Notifications.AndroidImportance.DEFAULT,
    sound: null,
    vibrationPattern: [],
  });
}

function permissionGranted(status: Notifications.NotificationPermissionsStatus) {
  const fields = status as unknown as PermissionStatusFields;
  return fields.status === 'granted' ||
    fields.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL ||
    fields.ios?.status === Notifications.IosAuthorizationStatus.EPHEMERAL;
}

export async function requestReminderNotificationPermission() {
  if (Platform.OS === 'web') return false;
  await configureReminderNotificationChannels();

  const current = await Notifications.getPermissionsAsync();
  if (permissionGranted(current)) return true;

  if ((current as unknown as PermissionStatusFields).status === 'denied') {
    Alert.alert(
      'Notificações desativadas',
      'Ativa as notificações do Rappel nas definições do dispositivo para receber os avisos dos lembretes.',
    );
    return false;
  }

  return new Promise<boolean>((resolve) => {
    Alert.alert(
      'Ativar notificações?',
      'O Rappel precisa de permissão para avisar quando chegar a hora do teu lembrete. Podes continuar a criar lembretes sem ativar os avisos.',
      [
        { text: 'Agora não', style: 'cancel', onPress: () => resolve(false) },
        {
          text: 'Continuar',
          onPress: () => {
            void Notifications.requestPermissionsAsync({
              ios: { allowAlert: true, allowBadge: false, allowSound: true },
            }).then((result: Notifications.NotificationPermissionsStatus) => resolve(permissionGranted(result))).catch(() => resolve(false));
          },
        },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

function fingerprint(reminder: Reminder) {
  return JSON.stringify({
    id: reminder.id,
    title: reminder.title,
    description: reminder.description,
    date: reminder.date.toISOString(),
    reminder: reminder.reminder,
    repeat: reminder.repeat,
    alarm: reminder.alarm,
    done: reminder.done,
  });
}

function addMonthsClamped(date: Date, amount: number, anchorDay: number) {
  const monthStart = new Date(
    date.getFullYear(),
    date.getMonth() + amount,
    1,
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
  );
  const lastDay = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getDate();
  monthStart.setDate(Math.min(anchorDay, lastDay));
  return monthStart;
}

function addYearsClamped(date: Date, amount: number, anchorDay: number, anchorMonth: number) {
  const year = date.getFullYear() + amount;
  const lastDay = new Date(year, anchorMonth + 1, 0).getDate();
  return new Date(
    year,
    anchorMonth,
    Math.min(anchorDay, lastDay),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
  );
}

function nextFireDate(reminder: Reminder, now: number): Date | null {
  const offset = alertOffsets[reminder.reminder ?? ''];
  if (reminder.done || reminder.reminder === 'Nenhum' || offset === undefined) return null;

  const dueDate = new Date(reminder.date);
  const repeat = reminder.repeat;
  if (!repeat || repeat === 'Nunca') {
    const oneTime = new Date(dueDate.getTime() - offset * 60_000);
    return oneTime.getTime() > now ? oneTime : null;
  }

  const anchorDay = dueDate.getDate();
  const anchorMonth = dueDate.getMonth();
  let candidate = new Date(dueDate);
  for (let index = 0; index < 100_000; index += 1) {
    const fireAt = new Date(candidate.getTime() - offset * 60_000);
    if (fireAt.getTime() > now) return fireAt;

    if (repeat === 'Todos os dias') {
      candidate.setDate(candidate.getDate() + 1);
    } else if (repeat === 'Todas as semanas') {
      candidate.setDate(candidate.getDate() + 7);
    } else if (repeat === 'Todos os meses') {
      candidate = addMonthsClamped(candidate, 1, anchorDay);
    } else if (repeat === 'Todos os anos') {
      candidate = addYearsClamped(candidate, 1, anchorDay, anchorMonth);
    } else {
      return null;
    }
  }
  return null;
}

function isReminderRequest(request: Notifications.NotificationRequest): request is ScheduledReminder {
  return typeof reminderData(request)?.reminderId === 'string';
}

async function getScheduledForReminder(id: string) {
  const requests = await Notifications.getAllScheduledNotificationsAsync();
  return requests.filter(
    (request: Notifications.NotificationRequest): request is ScheduledReminder =>
      isReminderRequest(request) && reminderData(request)?.reminderId === id,
  );
}

async function cancelReminderRequests(id: string) {
  const requests = await getScheduledForReminder(id);
  await Promise.all(requests.map((request) => Notifications.cancelScheduledNotificationAsync(request.identifier)));
}

async function canScheduleWithoutPrompt() {
  if (Platform.OS === 'web') return false;
  const status = await Notifications.getPermissionsAsync();
  return permissionGranted(status);
}

async function scheduleReminder(reminder: Reminder) {
  const fireAt = nextFireDate(reminder, Date.now());
  if (!fireAt) return;

  const channelId = reminder.alarm ? SOUND_CHANNEL_ID : SILENT_CHANNEL_ID;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: reminder.title,
      body: reminder.description || 'Está na hora do teu lembrete.',
      data: { reminderId: reminder.id, reminderFingerprint: fingerprint(reminder) },
      sound: reminder.alarm ? 'default' : false,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: fireAt,
      channelId,
    },
  });
}

export async function syncReminderNotification(
  reminder: Reminder,
  askPermission = false,
) {
  await configureReminderNotificationChannels();
  await cancelReminderRequests(reminder.id);

  if (reminder.done || !reminder.reminder || reminder.reminder === 'Nenhum') return;

  const allowed = askPermission
    ? await requestReminderNotificationPermission()
    : await canScheduleWithoutPrompt();
  if (allowed) await scheduleReminder(reminder);
}

export async function cancelReminderNotification(id: string) {
  await cancelReminderRequests(id);
}

export async function reconcileReminderNotifications(reminders: Reminder[]) {
  if (Platform.OS === 'web') return;
  await configureReminderNotificationChannels();
  const requests = await Notifications.getAllScheduledNotificationsAsync();
  const reminderRequests = requests.filter((request: Notifications.NotificationRequest) => isReminderRequest(request));
  const remindersById = new Map(reminders.map((reminder) => [reminder.id, reminder]));
  const requestsById = new Map<string, ScheduledReminder[]>();
  for (const request of reminderRequests) {
    const id = reminderData(request)?.reminderId;
    if (typeof id !== 'string') continue;
    requestsById.set(id, [...(requestsById.get(id) ?? []), request]);
  }

  for (const [id, scheduled] of requestsById) {
    const reminder = remindersById.get(id);
    const expectedFingerprint = reminder ? fingerprint(reminder) : null;
    const matching = reminder && !reminder.done && reminder.reminder && reminder.reminder !== 'Nenhum'
      ? scheduled.find((request) => reminderData(request)?.reminderFingerprint === expectedFingerprint)
      : undefined;
    for (const request of scheduled) {
      if (request !== matching) {
        await Notifications.cancelScheduledNotificationAsync(request.identifier);
      }
    }
  }

  if (!(await canScheduleWithoutPrompt())) return;

  for (const reminder of reminders) {
    const scheduled = requestsById.get(reminder.id) ?? [];
    const hasMatching = scheduled.some(
      (request) => reminderData(request)?.reminderFingerprint === fingerprint(reminder),
    );
    if (!hasMatching) await scheduleReminder(reminder);
  }
}
