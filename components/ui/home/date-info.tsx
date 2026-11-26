import React from 'react';
import { View } from 'react-native';
import { Text } from '../text';
import { formatDate, weekday } from '@/utils/date';
export function DateInfo({ date = new Date() }: { date?: Date }) {
 return <View><Text className="text-sm text-text">Hoje é {weekday(date)}</Text><Text className="mt-1 text-xs text-text-muted">{formatDate(date)}</Text></View>;
}
