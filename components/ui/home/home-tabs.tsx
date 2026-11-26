import React from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Text } from '../text';
import { Reminder } from '@/types/reminder';
import { formatDate, isSameDay, shortWeekday } from '@/utils/date';
import { ReminderCard } from './reminder-card';

const startOfWeek = (date: Date) => {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
};

export type ReminderFilter = 'Ativo' | 'Feito';

export function HomeTabs({
  reminders,
  filter,
  selectedDate,
  onFilterChange,
  onSelectDate,
}: {
  reminders: Reminder[];
  filter: ReminderFilter;
  selectedDate: Date | null;
  onFilterChange: (filter: ReminderFilter) => void;
  onSelectDate: (date: Date | null) => void;
}) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = startOfWeek(new Date());
    date.setDate(date.getDate() + index);
    return date;
  });
  const [filterTrackWidth, setFilterTrackWidth] = React.useState(0);
  const [filterPosition] = React.useState(() => new Animated.Value(filter === 'Feito' ? 1 : 0));
  const filterSegmentWidth = Math.max(0, filterTrackWidth - 8) / 2;

  React.useEffect(() => {
    const animation = Animated.spring(filterPosition, {
      toValue: filter === 'Feito' ? 1 : 0,
      stiffness: 280,
      damping: 28,
      mass: 0.8,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [filter, filterPosition]);

  const filterTranslateX = filterPosition.interpolate({
    inputRange: [0, 1],
    outputRange: [0, filterSegmentWidth],
  });

  return (
    <View
      className="rounded-t-[28px] bg-surface px-5 pt-2"
      style={{
        elevation: 8,
        shadowColor: '#000000',
        shadowOpacity: 0.24,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 5 },
      }}
    >
      <View className="flex-row items-center justify-between py-3">
        <View className="flex-row items-center">
          <View className="mr-2 h-6 min-w-6 items-center justify-center rounded-full border border-secondary px-1">
            <Text className="text-[10px] text-white">{reminders.length}</Text>
          </View>
          <Text className="text-sm font-semibold text-white">Lembretes</Text>
        </View>
        <View
          onLayout={(event) => setFilterTrackWidth(event.nativeEvent.layout.width)}
          className="relative flex-row rounded-full bg-surface-elevated p-1"
        >
          {filterTrackWidth > 0 ? (
            <Animated.View
              pointerEvents="none"
              className="absolute bottom-1 left-1 top-1 rounded-full bg-secondary"
              style={{ width: filterSegmentWidth, transform: [{ translateX: filterTranslateX }] }}
            />
          ) : null}
          {(['Ativo', 'Feito'] as const).map((value) => {
            const selected = filter === value;
            return (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => onFilterChange(value)}
                className="z-10 min-w-[64px] items-center rounded-full px-3 py-1"
              >
                <Text className={`text-xs ${selected ? 'text-white' : 'text-text-muted'}`}>{value}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="flex-row items-center justify-between py-3">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: selectedDate === null }}
          accessibilityLabel="Mostrar lembretes de todos os dias"
          onPress={() => onSelectDate(null)}
          className={`rounded-full px-2 py-1 ${selectedDate === null ? 'bg-secondary' : ''}`}
        >
          <Text className={`text-xs ${selectedDate === null ? 'font-bold text-white' : 'text-text-muted'}`}>Todos</Text>
        </Pressable>
        {days.map((date) => {
          const selected = selectedDate !== null && isSameDay(date, selectedDate);
          return (
            <Pressable
              key={date.toISOString()}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={formatDate(date)}
              onPress={() => onSelectDate(date)}
              className="items-center px-1 py-1"
            >
              <Text className={`text-xs ${selected ? 'font-bold text-secondary' : 'text-text-muted'}`}>
                {shortWeekday(date).slice(0, 3)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function EmptyReminders({ filter, selectedDate }: { filter: ReminderFilter; selectedDate: Date | null }) {
  const [opacity] = React.useState(() => new Animated.Value(0));

  React.useEffect(() => {
    const animation = Animated.timing(opacity, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View style={{ opacity }} className="items-center px-5 py-8">
      <Text className="text-base font-semibold text-white">
        Sem lembretes {filter === 'Feito' ? 'concluídos' : 'ativos'}{selectedDate ? ' neste dia' : ''}
      </Text>
      <Text className="mt-1 text-center text-sm text-text-muted">
        {selectedDate ? 'Escolhe outro dia ou adiciona um lembrete.' : 'Adiciona um lembrete para o veres aqui.'}
      </Text>
    </Animated.View>
  );
}

export function HomeReminderCards({
  reminders,
  isReady,
  filter,
  selectedDate,
  onOpen,
}: {
  reminders: Reminder[];
  isReady: boolean;
  filter: ReminderFilter;
  selectedDate: Date | null;
  onOpen: (id: string) => void;
}) {
  const visible = reminders
    .filter((item) => (selectedDate === null || isSameDay(new Date(item.date), selectedDate))
      && (filter === 'Feito' ? item.done : !item.done))
    .sort((first, second) => new Date(first.date).getTime() - new Date(second.date).getTime());
  const transitionKey = `${filter}-${selectedDate?.toDateString() ?? 'all'}`;

  if (!isReady) {
    return <AnimatedTabContent key={transitionKey}><View className="flex-1 items-center justify-center bg-surface px-4 py-12"><Text className="text-sm text-text-muted">A carregar os teus lembretes…</Text></View></AnimatedTabContent>;
  }

  if (visible.length === 0) {
    return (
      <AnimatedTabContent key={transitionKey}>
        <View className="bg-surface px-4 pt-3" style={{ flexGrow: 1 }}>
          <EmptyReminders filter={filter} selectedDate={selectedDate} />
        </View>
      </AnimatedTabContent>
    );
  }

  return (
    <AnimatedTabContent key={transitionKey}>
      <View className="bg-surface px-4 pt-3" style={{ flexGrow: 1 }}>
        {visible.map((item) => <ReminderCard key={item.id} reminder={item} onPress={() => onOpen(item.id)} />)}
      </View>
    </AnimatedTabContent>
  );
}

function AnimatedTabContent({ children }: { children: React.ReactNode }) {
  const [progress] = React.useState(() => new Animated.Value(0));
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [10, 0] });

  React.useEffect(() => {
    const animation = Animated.spring(progress, {
      toValue: 1,
      stiffness: 220,
      damping: 25,
      mass: 0.9,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [progress]);

  return <Animated.View style={{ flexGrow: 1, opacity: progress, transform: [{ translateY }] }}>{children}</Animated.View>;
}
