import React from 'react';
import { View } from 'react-native';
export function ProgressBar({ progress = 0.75 }: { progress?: number }) { return <View className="h-2 rounded-full bg-surface-elevated"><View className="h-2 rounded-full bg-secondary" style={{ width: `${Math.max(0, Math.min(progress, 1)) * 100}%` }} /></View>; }
