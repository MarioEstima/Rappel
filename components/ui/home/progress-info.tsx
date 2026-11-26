import React from 'react';
import { View } from 'react-native';
import { Text } from '../text';
import { Reminder } from '@/types/reminder';
export function ProgressInfo({ reminders }: { reminders: Reminder[] }) {
  const completed = reminders.filter((reminder) => reminder.done).length;
  const percentage = reminders.length ? Math.round((completed / reminders.length) * 100) : 0;
  return <View className="items-end"><Text className="text-sm text-secondary">{percentage}% Concluído</Text><Text className="mt-1 text-xs text-text-muted text-right">{completed} de {reminders.length} lembretes</Text></View>;
}
