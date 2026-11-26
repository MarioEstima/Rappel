import React from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Text } from './text';

export function SegmentedControl({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const [width, setWidth] = React.useState(0);
  const selectedIndex = Math.max(0, options.indexOf(value));
  const [position] = React.useState(() => new Animated.Value(selectedIndex));
  const segmentWidth = Math.max(0, width - 8) / Math.max(options.length, 1);

  React.useEffect(() => {
    Animated.spring(position, {
      toValue: selectedIndex,
      stiffness: 260,
      damping: 26,
      mass: 0.8,
      useNativeDriver: true,
    }).start();
  }, [position, selectedIndex]);

  const translateX = position.interpolate({
    inputRange: options.map((_, index) => index),
    outputRange: options.map((_, index) => index * segmentWidth),
  });

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      className="relative flex-row rounded-full bg-surface-elevated p-1"
      accessibilityRole="tablist"
    >
      {width > 0 ? (
        <Animated.View
          pointerEvents="none"
          className="absolute bottom-1 left-1 top-1 rounded-full bg-secondary"
          style={{ width: segmentWidth, transform: [{ translateX }] }}
        />
      ) : null}
      {options.map((option, index) => {
        const selected = value === option;
        return (
          <Pressable
            key={option}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option)}
            className="z-10 min-h-10 flex-1 items-center justify-center px-2"
          >
            <Text
              numberOfLines={1}
              className={`text-xs font-medium ${selected ? 'text-white' : 'text-text-muted'}`}
            >
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
