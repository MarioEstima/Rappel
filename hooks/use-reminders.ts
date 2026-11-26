import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';
import * as Notifications from 'expo-notifications';
import { readLocalValue, writeLocalValue } from '@/storage/local-storage';
import { Reminder } from '@/types/reminder';
import { createReminderRecord, deleteReminderRecord, reviveReminderDates, updateReminderRecord } from '@/viewmodels/reminder-view-model';
import { cancelReminderNotification, reconcileReminderNotifications, syncReminderNotification } from '@/services/reminder-notifications';

const STORAGE_KEY = 'rappel.reminders.v1';
type RemindersContextValue = {
  reminders: Reminder[];
  isReady: boolean;
  createReminder: (input: Omit<Reminder, 'id'> & { id?: string }) => Promise<Reminder>;
  updateReminder: (reminder: Reminder) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
};
const RemindersContext = createContext<RemindersContextValue | null>(null);

export function RemindersProvider({ children }: { children: React.ReactNode }) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isReady, setIsReady] = useState(false);
  const remindersRef = useRef(reminders);
  remindersRef.current = reminders;

  useEffect(() => {
    let active = true;
    readLocalValue<Reminder[]>(STORAGE_KEY, []).then((stored) => {
      if (!active) return;
      setReminders(reviveReminderDates(stored));
      setIsReady(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (isReady) void writeLocalValue(STORAGE_KEY, reminders).catch((error) => console.error('Could not save reminders locally.', error));
  }, [isReady, reminders]);

  useEffect(() => {
    if (!isReady) return;
    const reconcile = () => {
      void reconcileReminderNotifications(remindersRef.current).catch((error) => {
        console.error('Could not synchronize reminder notifications.', error);
      });
    };
    reconcile();
    const appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') reconcile();
    });
    const notificationSubscription = Notifications.addNotificationReceivedListener((notification: Notifications.Notification) => {
      const reminderId = notification.request.content.data?.reminderId;
      const reminder = typeof reminderId === 'string'
        ? remindersRef.current.find((item) => item.id === reminderId)
        : undefined;
      if (reminder) {
        void syncReminderNotification(reminder).catch((error) => {
          console.error('Could not schedule the next reminder occurrence.', error);
        });
      } else {
        reconcile();
      }
    });
    return () => {
      appStateSubscription.remove();
      notificationSubscription.remove();
    };
  }, [isReady]);

  const createReminder = async (input: Omit<Reminder, 'id'> & { id?: string }) => {
    const reminder = createReminderRecord(input);
    const next = [reminder, ...reminders];
    try {
      await writeLocalValue(STORAGE_KEY, next);
    } catch (error) {
      const detail = error instanceof Error ? ` ${error.message}` : '';
      throw new Error(`Não foi possível guardar o lembrete neste dispositivo.${detail}`);
    }
    setReminders(next);
    if (reminder.reminder && reminder.reminder !== 'Nenhum') {
      try {
        await syncReminderNotification(reminder, true);
      } catch (error) {
        console.error('Could not schedule the reminder notification.', error);
        Alert.alert('Lembrete guardado', 'Não foi possível agendar o aviso deste lembrete. Podes continuar a usar o Rappel e tentar novamente mais tarde.');
      }
    }
    return reminder;
  };
  const updateReminder = async (reminder: Reminder) => {
    const previous = reminders.find((item) => item.id === reminder.id);
    const next = updateReminderRecord(reminders, reminder);
    await writeLocalValue(STORAGE_KEY, next);
    setReminders(next);
    const shouldAskPermission = Boolean(
      reminder.reminder && reminder.reminder !== 'Nenhum' &&
      (!previous?.reminder || (!previous.alarm && reminder.alarm)),
    );
    try {
      await syncReminderNotification(reminder, shouldAskPermission);
    } catch (error) {
      console.error('Could not synchronize the reminder notification.', error);
      Alert.alert('Lembrete guardado', 'Não foi possível atualizar o aviso deste lembrete. Podes continuar a usar o Rappel e tentar novamente mais tarde.');
    }
  };
  const deleteReminder = async (id: string) => {
    const next = await deleteReminderRecord(reminders, id);
    await writeLocalValue(STORAGE_KEY, next);
    setReminders(next);
    await cancelReminderNotification(id);
  };

  return React.createElement(RemindersContext.Provider, { value: { reminders, isReady, createReminder, updateReminder, deleteReminder } }, children);
}

export function useReminders() {
  const context = useContext(RemindersContext);
  if (!context) throw new Error('useReminders must be used inside RemindersProvider');
  return context;
}
