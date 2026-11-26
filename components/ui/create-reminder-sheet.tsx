import React from "react";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetTextInput,
  useBottomSheetModal,
} from "@gorhom/bottom-sheet";
import { Animated, Pressable, View } from "react-native";
import { Text } from "./text";
import { Colors } from "@/constants/theme";
import { Reminder } from "@/types/reminder";
import { formatDate, formatTime } from "@/utils/date";
import { Icon } from "./icon";
import { SegmentedControl } from "./segmented-control";
import { DateTimePickerSheet } from "./date-time-picker-sheet";
import { AnimatedToggle } from "./animated-toggle";
import { Button } from "./button";

const priorities: NonNullable<Reminder["priority"]>[] = [
  "Normal",
  "Importante",
  "Urgente",
];
const categories = ["Pessoal", "Casa", "Trabalho", "Saúde"];
const alerts = [
  "Nenhum",
  "Na hora",
  "5 min antes",
  "15 min antes",
  "1 hora antes",
];
const repeats = [
  "Nunca",
  "Todos os dias",
  "Todas as semanas",
  "Todos os meses",
];

function CompactSelect({
  label,
  value,
  options,
  open,
  onToggle,
  onSelect,
}: {
  label: string;
  value: string;
  options: string[];
  open: boolean;
  onToggle: () => void;
  onSelect: (value: string) => void;
}) {
  const [contentHeight, setContentHeight] = React.useState(0);
  const [expansion] = React.useState(() => new Animated.Value(open ? 1 : 0));
  const animatedHeight = expansion.interpolate({
    inputRange: [0, 1],
    outputRange: [0, contentHeight],
  });

  React.useEffect(() => {
    const animation = open
      ? Animated.spring(expansion, {
          toValue: 1,
          stiffness: 260,
          damping: 28,
          mass: 0.9,
          useNativeDriver: false,
        })
      : Animated.timing(expansion, {
          toValue: 0,
          duration: 110,
          useNativeDriver: false,
        });
    animation.start();
    return () => animation.stop();
  }, [expansion, open]);

  return (
    <View className="overflow-hidden rounded-2xl bg-surface-elevated">
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        className="min-h-14 flex-row items-center px-4"
      >
        <Text className="flex-1 text-sm font-medium">{label}</Text>
        <Text className="mr-2 text-xs text-text-muted">{value}</Text>
        <Icon
          name={open ? "expand-less" : "expand-more"}
          size={20}
          color={Colors.textMuted}
        />
      </Pressable>
      <Animated.View
        pointerEvents={open ? "auto" : "none"}
        accessibilityElementsHidden={!open}
        importantForAccessibility={open ? "auto" : "no-hide-descendants"}
        className="overflow-hidden"
        style={{ height: animatedHeight, opacity: expansion }}
      >
        <View
          onLayout={(event) =>
            setContentHeight(event.nativeEvent.layout.height)
          }
          className="gap-1 border-t border-surface px-2 py-2"
        >
          {options.map((option) => {
            const selected = option === value;
            return (
              <Pressable
                key={option}
                onPress={() => onSelect(option)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                className="min-h-12 flex-row items-center rounded-xl px-2"
              >
                <View
                  className={`mr-3 h-5 w-5 items-center justify-center rounded-full border ${selected ? "border-secondary" : "border-text-muted"}`}
                >
                  {selected ? (
                    <View className="h-2.5 w-2.5 rounded-full bg-secondary" />
                  ) : null}
                </View>
                <Text
                  className={`flex-1 text-sm ${selected ? "text-white" : "text-text-muted"}`}
                >
                  {option}
                </Text>
                {selected ? (
                  <Icon name="check" size={18} color={Colors.secondary} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </Animated.View>
    </View>
  );
}

function DateTimeRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: string;
  label: string;
  value: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" className="min-h-14 flex-row items-center rounded-2xl bg-surface-elevated px-3 py-3">
      <Icon name={icon} size={19} color={Colors.textMuted} />
      <Text className="ml-3 flex-1 text-sm">{label}</Text>
      <Text className="mr-2 text-sm text-secondary">{value}</Text>
      <Icon name="chevron-right" size={18} color={Colors.textMuted} />
    </Pressable>
  );
}

export const CreateReminderSheet = React.forwardRef<
  BottomSheetModal,
  { onCreate: (reminder: Reminder) => void | Promise<void> }
>(function CreateReminderSheet({ onCreate }, ref) {
  const { dismiss } = useBottomSheetModal();
  const dateTimePickerRef = React.useRef<BottomSheetModal>(null);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [date, setDate] = React.useState(() => new Date());
  const [priority, setPriority] =
    React.useState<NonNullable<Reminder["priority"]>>("Normal");
  const [category, setCategory] = React.useState("Pessoal");
  const [alarm, setAlarm] = React.useState(true);
  const [alert, setAlert] = React.useState("Na hora");
  const [repeat, setRepeat] = React.useState("Nunca");
  const [expandedSelect, setExpandedSelect] = React.useState<
    "alert" | "repeat" | null
  >(null);
  const [error, setError] = React.useState("");

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setDate(new Date());
    setPriority("Normal");
    setCategory("Pessoal");
    setAlarm(true);
    setAlert("Na hora");
    setRepeat("Nunca");
    setExpandedSelect(null);
    setError("");
  };
  const save = async () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Escreve um título para o lembrete.");
      return;
    }
    const color: Reminder["color"] =
      category === "Casa"
        ? "yellow"
        : category === "Trabalho"
          ? "tertiary"
          : "white";
    try {
      await onCreate({
        id: `${Date.now()}`,
        title: cleanTitle,
        description: description.trim() || undefined,
        done: false,
        date,
        category,
        priority,
        reminder: alert === "Nenhum" ? undefined : alert,
        repeat: repeat === "Nunca" ? undefined : repeat,
        color,
        alarm,
      });
      resetForm();
      dismiss();
    } catch (createError) {
      const reason = createError instanceof Error && createError.message
        ? createError.message
        : "Verifica o armazenamento disponível e tenta novamente.";
      setError(`Não foi possível guardar o lembrete. ${reason}`);
    }
  };

  return (
    <>
    <BottomSheetModal
      ref={ref}
      snapPoints={["65%", "92%"]}
      enablePanDownToClose
      keyboardBehavior="interactive"
      backgroundStyle={{ backgroundColor: Colors.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32 }}
      handleIndicatorStyle={{ backgroundColor: Colors.neutral }}
      backdropComponent={(props) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          opacity={0.55}
        />
      )}
    >
      <BottomSheetScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }}
      >
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => {
              resetForm();
              dismiss();
            }}
          >
            <Text className="text-secondary">Cancelar</Text>
          </Pressable>
          <Text className="font-semibold">Novo Lembrete</Text>
          <Pressable
            onPress={save}
            className="rounded-full bg-secondary px-4 py-2"
          >
            <Text className="font-semibold">Guardar</Text>
          </Pressable>
        </View>

        <View className="rounded-2xl bg-surface-elevated p-4">
          <Text className="text-xs font-semibold text-text-muted">
            O QUE QUERES LEMBRAR?
          </Text>
          <BottomSheetTextInput
            value={title}
            onChangeText={(value) => {
              setTitle(value);
              setError("");
            }}
            placeholder="Título do lembrete"
            placeholderTextColor={Colors.neutral}
            returnKeyType="next"
            style={{
              color: Colors.text,
              fontSize: 20,
              lineHeight: 28,
              paddingVertical: 10,
            }}
          />
          <BottomSheetTextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Adicionar descrição"
            placeholderTextColor={Colors.neutral}
            multiline
            style={{
              color: Colors.text,
              lineHeight: 24,
              paddingVertical: 8,
              minHeight: 52,
            }}
          />
          {error ? <Text className="text-xs text-red-400">{error}</Text> : null}
        </View>

        <DateTimeRow
          icon="event"
          label="Data e hora"
          value={`${formatDate(date)} · ${formatTime(date)}`}
          onPress={() => dateTimePickerRef.current?.present()}
        />

        <CompactSelect
          label="Alerta"
          value={alert}
          options={alerts}
          open={expandedSelect === "alert"}
          onToggle={() =>
            setExpandedSelect((current) =>
              current === "alert" ? null : "alert",
            )
          }
          onSelect={(value) => {
            setAlert(value);
            setExpandedSelect(null);
          }}
        />

        <CompactSelect
          label="Repetir"
          value={repeat}
          options={repeats}
          open={expandedSelect === "repeat"}
          onToggle={() =>
            setExpandedSelect((current) =>
              current === "repeat" ? null : "repeat",
            )
          }
          onSelect={(value) => {
            setRepeat(value);
            setExpandedSelect(null);
          }}
        />

        <View>
          <Text className="mb-2 text-sm font-semibold">Prioridade</Text>
          <SegmentedControl
            options={priorities}
            value={priority}
            onChange={(value) =>
              setPriority(value as NonNullable<Reminder["priority"]>)
            }
          />
        </View>

        <View>
          <Text className="mb-2 text-sm font-semibold">Categoria</Text>
          <SegmentedControl
            options={categories}
            value={category}
            onChange={setCategory}
          />
        </View>

        <View className="flex-row items-center justify-between rounded-2xl bg-surface-elevated px-4 py-3">
          <View>
            <Text className="text-sm">Alarme sonoro e vibração</Text>
            <Text className="mt-1 text-xs text-text-muted">
              {alarm ? "Ativado para este lembrete" : "Desativado"}
            </Text>
          </View>
          <AnimatedToggle value={alarm} onChange={setAlarm} accessibilityLabel="Alarme sonoro e vibração" />
        </View>
        <Button label="Criar Lembrete" onPress={save} />
      </BottomSheetScrollView>
    </BottomSheetModal>
    <DateTimePickerSheet ref={dateTimePickerRef} value={date} onChange={setDate} />
    </>
  );
});
