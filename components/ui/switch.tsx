import React from 'react';
import { Switch as NativeSwitch, SwitchProps } from 'react-native';
import { Colors } from '@/constants/theme';
export function Switch(props: SwitchProps) { return <NativeSwitch trackColor={{ false: Colors.surfaceElevated, true: Colors.secondary }} thumbColor={Colors.text} {...props} />; }
