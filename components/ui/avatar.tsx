import React from 'react';
import { View } from 'react-native';
import { Icon } from './icon';
export function Avatar({ size = 40 }: { size?: number }) { return <View style={{ width: size, height: size, borderRadius: size / 2 }} className="bg-secondary items-center justify-center"><Icon name="user" size={size * 0.45} color="#FFFFFF" /></View>; }
