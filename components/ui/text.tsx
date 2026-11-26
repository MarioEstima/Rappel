import React from 'react';
import { Text as NativeText, TextProps } from 'react-native';

export function Text({ className = '', ...props }: TextProps & { className?: string }) {
  return <NativeText {...props} className={`font-regular text-text ${className}`} />;
}
