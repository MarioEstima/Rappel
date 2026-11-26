import React from 'react';
import { Pressable } from 'react-native';
import { Icon } from './icon';
export function IconButton({ name, variant = 'default', onPress }: { name: string; variant?: 'default' | 'tertiary' | 'danger'; onPress?: () => void }) { const cls = variant === 'danger' ? 'bg-danger' : variant === 'tertiary' ? 'bg-tertiary' : 'bg-surface-elevated'; return <Pressable onPress={onPress} className={`w-11 h-11 rounded-full items-center justify-center ${cls}`}><Icon name={name} color={variant === 'danger' ? '#641E16' : '#F5F7FA'} /></Pressable>; }
