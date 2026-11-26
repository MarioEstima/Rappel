import React from 'react';
import { Animated, View } from 'react-native';
import { DateInfo } from './date-info';
import { ProgressInfo } from './progress-info';
import { Reminder } from '@/types/reminder';
import { useProfile } from '@/hooks/use-profile';

export function GreetingSection({ scrollY, reminders }: { scrollY: Animated.Value; reminders: Reminder[] }) {
  const { profile } = useProfile();
  const displayName = profile.name.trim() || 'Usuário';

  // Keep the hero's measured height fixed. Only its visual content moves so the
  // list's scroll offset never changes while the parallax is running.
  return (
    <View className="h-[190px] overflow-hidden bg-background px-5 pt-1 pb-5">
      <Animated.Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.65} className="text-5xl font-medium text-secondary" style={{
        opacity: scrollY.interpolate({ inputRange: [0, 150, 205], outputRange: [1, 1, 0], extrapolate: 'clamp' }),
        transform: [
          { translateY: scrollY.interpolate({ inputRange: [0, 180], outputRange: [0, -48], extrapolate: 'clamp' }) },
          { scale: scrollY.interpolate({ inputRange: [0, 180], outputRange: [1, 0.82], extrapolate: 'clamp' }) },
        ],
      }}>
        Bom dia, {displayName}
      </Animated.Text>
      <Animated.View className="mt-4 flex-row items-start justify-between" style={{
        opacity: scrollY.interpolate({ inputRange: [0, 70, 125], outputRange: [1, 0.4, 0], extrapolate: 'clamp' }),
        transform: [{ translateY: scrollY.interpolate({ inputRange: [0, 125], outputRange: [0, -44], extrapolate: 'clamp' }) }],
      }}>
        <DateInfo />
        <ProgressInfo reminders={reminders} />
      </Animated.View>
    </View>
  );
}
