import React from 'react';
import { View } from 'react-native';
import { Icon } from './icon';
import { Input } from './input';
export function SearchInput(props: React.ComponentProps<typeof Input>) { return <View className="flex-row items-center rounded-xl bg-surface-elevated px-3"><Icon name="search" color="#A4ABB7" /><Input {...props} className="flex-1 bg-transparent" placeholder={props.placeholder ?? 'Pesquisar'} /></View>; }
