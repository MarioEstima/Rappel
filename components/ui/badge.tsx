import React from 'react';
import { View } from 'react-native';
import { Text } from './text';
export function Badge({ label }: { label: string }) { return <View className="min-w-5 rounded-full bg-secondary px-1.5 py-0.5 items-center"><Text className="text-xs">{label}</Text></View>; }
