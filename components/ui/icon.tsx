import React from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

type IconProps = { name: string; size?: number; color?: string };

const aliases: Record<string, string> = {
  plus: 'add',
  bell: 'notifications-none',
  notification: 'notifications-none',
  user: 'person-outline',
  chevron: 'chevron-right',
  close: 'close',
  more: 'more-horiz',
  repeat: 'repeat',
  search: 'search',
  calendar: 'calendar-today',
  clock: 'schedule',
  trash: 'delete-outline',
  image: 'image',
  link: 'link',
  tag: 'sell',
};

export function Icon({ name, size = 22, color = '#F5F7FA' }: IconProps) {
  return (
    <MaterialIcons
      name={(aliases[name] ?? name) as React.ComponentProps<typeof MaterialIcons>['name']}
      size={size}
      color={color}
    />
  );
}
