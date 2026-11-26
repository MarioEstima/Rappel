import React from 'react';
import { Pressable } from 'react-native';
import { Icon } from './icon';
import { Text } from './text';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  icon?: string | null;
  iconPosition?: 'left' | 'right';
  rounded?: 'full' | '4xl';
  size?: 'regular' | 'fab';
  accessibilityLabel?: string;
  disabled?: boolean;
  className?: string;
};

const variantStyles = {
  primary: { container: 'bg-secondary', text: 'text-white', icon: '#FFFFFF' },
  secondary: { container: 'bg-surface-elevated', text: 'text-white', icon: '#F5F7FA' },
  outline: { container: 'border border-surface-elevated bg-transparent', text: 'text-white', icon: '#F5F7FA' },
  danger: { container: 'border border-danger/50 bg-transparent', text: 'text-danger', icon: '#FFB4AB' },
  ghost: { container: 'bg-transparent', text: 'text-white', icon: '#F5F7FA' },
} as const;

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon = null,
  iconPosition = 'left',
  rounded = 'full',
  size = 'regular',
  accessibilityLabel,
  disabled = false,
  className = '',
}: ButtonProps) {
  const style = variantStyles[variant];
  const iconElement = icon ? <Icon name={icon} size={size === 'fab' ? 28 : 18} color={style.icon} /> : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`flex-row items-center justify-center ${size === 'fab' ? 'h-[72px] w-[72px] p-0' : 'min-h-12 px-5 py-3'} ${rounded === 'full' ? 'rounded-full' : 'rounded-[32px]'} ${style.container} ${disabled ? 'opacity-50' : 'active:opacity-80'} ${className}`}
    >
      {iconPosition === 'left' ? iconElement : null}
      {label ? <Text className={`${icon ? 'mx-2' : ''} text-sm font-semibold ${style.text}`}>{label}</Text> : null}
      {iconPosition === 'right' ? iconElement : null}
    </Pressable>
  );
}
