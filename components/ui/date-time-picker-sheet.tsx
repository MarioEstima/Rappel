import React from 'react';
import { BottomSheetBackdrop, BottomSheetModal, BottomSheetScrollView, BottomSheetTextInput, useBottomSheetModal } from '@gorhom/bottom-sheet';
import { Pressable, View } from 'react-native';
import { Colors } from '@/constants/theme';
import { formatDate, formatTime } from '@/utils/date';
import { Icon } from './icon';
import { Text } from './text';

const weekdays = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

export const DateTimePickerSheet = React.forwardRef<
  BottomSheetModal,
  { value: Date; onChange: (date: Date) => void }
>(function DateTimePickerSheet({ value, onChange }, ref) {
  const { dismiss } = useBottomSheetModal();
  const [month, setMonth] = React.useState(() => new Date(value.getFullYear(), value.getMonth(), 1));
  const [timeText, setTimeText] = React.useState(() => formatTime(value));
  const offset = (month.getDay() + 6) % 7;
  const dayCount = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: dayCount }, (_, index) => index + 1),
  ];
  const monthLabel = new Intl.DateTimeFormat('pt-PT', { month: 'long', year: 'numeric' }).format(month);

  React.useEffect(() => {
    setTimeText(formatTime(value));
  }, [value]);

  const changeMonth = (amount: number) => {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  };

  const changeDate = (day: number) => {
    onChange(new Date(month.getFullYear(), month.getMonth(), day, value.getHours(), value.getMinutes()));
  };

  const changeTime = (text: string) => {
    setTimeText(text);
    const match = /^(\d{2}):(\d{2})$/.exec(text);
    if (!match) return;
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (hours > 23 || minutes > 59) return;
    const next = new Date(value);
    next.setHours(hours, minutes, 0, 0);
    onChange(next);
  };

  return (
    <BottomSheetModal
      ref={ref}
      stackBehavior="push"
      snapPoints={['82%']}
      enablePanDownToClose
      backgroundStyle={{ backgroundColor: Colors.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32 }}
      handleIndicatorStyle={{ backgroundColor: Colors.neutral }}
      backdropComponent={(props) => (
        <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.55} />
      )}
    >
      <BottomSheetScrollView contentContainerStyle={{ padding: 20, paddingBottom: 36, gap: 20 }}>
        <View className="flex-row items-center justify-between">
          <Text className="text-lg font-semibold">Data e hora</Text>
          <Pressable
            onPress={() => dismiss()}
            accessibilityLabel="Fechar seletor de data e hora"
            className="h-9 w-9 items-center justify-center rounded-full bg-surface-elevated"
          >
            <Icon name="close" size={18} color={Colors.textMuted} />
          </Pressable>
        </View>

        <View className="rounded-2xl bg-surface-elevated p-4">
          <View className="mb-4 flex-row items-center justify-between">
            <Pressable
              onPress={() => changeMonth(-1)}
              accessibilityLabel="Mês anterior"
              className="h-10 w-10 items-center justify-center rounded-full bg-surface"
            >
              <Icon name="chevron-left" color={Colors.text} />
            </Pressable>
            <Text className="text-base font-semibold capitalize">{monthLabel}</Text>
            <Pressable
              onPress={() => changeMonth(1)}
              accessibilityLabel="Mês seguinte"
              className="h-10 w-10 items-center justify-center rounded-full bg-surface"
            >
              <Icon name="chevron-right" color={Colors.text} />
            </Pressable>
          </View>

          <View className="mb-2 flex-row">
            {weekdays.map((day, index) => (
              <Text key={`${day}-${index}`} className="flex-1 text-center text-xs text-text-muted">{day}</Text>
            ))}
          </View>
          <View className="flex-row flex-wrap">
            {cells.map((day, index) => {
              if (day === null) return <View key={`blank-${index}`} className="mb-1 h-11 w-[14.285%]" />;
              const selected = day === value.getDate()
                && month.getMonth() === value.getMonth()
                && month.getFullYear() === value.getFullYear();
              return (
                <Pressable
                  key={day}
                  onPress={() => changeDate(day)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  className={`mb-1 h-11 w-[14.285%] items-center justify-center rounded-full ${selected ? 'bg-secondary' : ''}`}
                >
                  <Text className={`text-sm ${selected ? 'font-bold text-white' : 'text-text'}`}>{day}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="rounded-2xl bg-surface-elevated p-4">
          <Text className="mb-3 text-sm font-semibold">Hora</Text>
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-xs text-text-muted">Hora selecionada</Text>
              <Text className="mt-1 text-sm font-medium">{formatDate(value)}</Text>
            </View>
            <View className="w-28 rounded-xl bg-surface px-3 py-2">
              <BottomSheetTextInput
                value={timeText}
                onChangeText={changeTime}
                keyboardType="numbers-and-punctuation"
                accessibilityLabel="Hora, formato horas e minutos"
                placeholder="HH:mm"
                placeholderTextColor={Colors.neutral}
                maxLength={5}
                style={{ color: Colors.text, fontSize: 20, fontWeight: '600', textAlign: 'center' }}
              />
            </View>
          </View>
          <Text className="mt-2 text-xs text-text-muted">Formato 24 horas · exemplo: 14:30</Text>
        </View>

        <Pressable
          onPress={() => dismiss()}
          className="items-center rounded-full bg-secondary py-4"
        >
          <Text className="font-semibold">Confirmar · {formatDate(value)} às {formatTime(value)}</Text>
        </Pressable>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
});
