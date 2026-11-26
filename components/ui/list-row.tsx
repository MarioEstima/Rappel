import React from 'react';
import { Pressable, View } from 'react-native';
import { Text } from './text';
import { Icon } from './icon';
export function ListRow({ title, subtitle, icon, onPress }: { title: string; subtitle?: string; icon: string; onPress?: () => void }) { return <Pressable onPress={onPress} className="flex-row items-center py-4"><View className="w-11"><Icon name={icon} color="#A4ABB7" /></View><View className="flex-1"><Text className="font-semibold">{title}</Text>{subtitle ? <Text className="text-sm text-text-muted mt-1">{subtitle}</Text> : null}</View><Icon name="chevron" color="#A4ABB7" /></Pressable>; }
