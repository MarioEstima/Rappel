import React from 'react';
import { Pressable } from 'react-native';
import { Text } from './text';
export function Chip({ label, selected = false, onPress }: { label: string; selected?: boolean; onPress?: () => void }) { return <Pressable onPress={onPress} className={`rounded-full px-4 py-2 ${selected ? 'bg-secondary' : 'bg-surface-elevated'}`}><Text className="text-sm">{label}</Text></Pressable>; }
