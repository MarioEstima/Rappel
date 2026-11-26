import React from 'react';
import { TextInput, TextInputProps } from 'react-native';
import { Colors } from '@/constants/theme';
export function Input(props: TextInputProps) { return <TextInput placeholderTextColor={Colors.neutral} {...props} className={`rounded-xl bg-surface-elevated px-4 py-3 text-text font-regular ${props.className ?? ''}`} />; }
