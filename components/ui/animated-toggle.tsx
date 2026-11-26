import React from 'react';
import { Animated, Pressable } from 'react-native';

type AnimatedToggleProps = {
  value: boolean;
  onChange: (value: boolean) => void;
  accessibilityLabel: string;
};

export function AnimatedToggle({ value, onChange, accessibilityLabel }: AnimatedToggleProps) {
  const [position] = React.useState(() => new Animated.Value(value ? 1 : 0));
  const translateX = position.interpolate({ inputRange: [0, 1], outputRange: [2, 22] });

  React.useEffect(() => {
    const animation = Animated.spring(position, {
      toValue: value ? 1 : 0,
      stiffness: 300,
      damping: 24,
      mass: 0.8,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [position, value]);

  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      className={`h-8 w-14 justify-center rounded-full ${value ? 'bg-secondary' : 'bg-surface'}`}
      hitSlop={8}
    >
      <Animated.View className="h-6 w-6 rounded-full bg-white" style={{ transform: [{ translateX }] }} />
    </Pressable>
  );
}
