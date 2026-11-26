import { Pressable, View } from "react-native";
import { Reminder } from "@/types/reminder";
import { formatTime } from "@/utils/date";
import { Colors } from "@/constants/theme";
import { Icon } from "../icon";
import { Text } from "../text";

function colorForReminder(id: string) {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
  }
  const hue = hash % 360;
  const saturation = 0.76;
  const lightness = 0.82;
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const section = hue / 60;
  const intermediate = chroma * (1 - Math.abs((section % 2) - 1));
  const [red, green, blue] = section < 1 ? [chroma, intermediate, 0]
    : section < 2 ? [intermediate, chroma, 0]
      : section < 3 ? [0, chroma, intermediate]
        : section < 4 ? [0, intermediate, chroma]
          : section < 5 ? [intermediate, 0, chroma]
            : [chroma, 0, intermediate];
  const match = lightness - chroma / 2;
  const hex = (value: number) => Math.round((value + match) * 255).toString(16).padStart(2, '0');
  return `#${hex(red)}${hex(green)}${hex(blue)}`;
}

export function ReminderCard({
  reminder,
  onPress,
}: {
  reminder: Reminder;
  onPress: () => void;
}) {
  const date = new Date(reminder.date);
  const backgroundColor = colorForReminder(reminder.id);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${reminder.title}, ${formatTime(date)}${reminder.priority ? `, ${reminder.priority}` : ""}${reminder.done ? ", concluído" : ""}`}
      className="mb-4 overflow-hidden rounded-3xl"
      style={{ backgroundColor, elevation: 2 }}
    >
      <View className="p-5">
        <View className="mb-3 flex-row flex-wrap items-center justify-between gap-2">
          <View className="rounded-full bg-black/5 px-2.5 py-1">
            <Text className="text-xs font-semibold text-black">
              {reminder.category ?? "Pessoal"}
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <View className="flex-row items-center rounded-full bg-black/5 px-2 py-1">
              <Icon
                name={reminder.done ? "check" : "clock"}
                size={13}
                color={reminder.done ? "#15803D" : Colors.primary}
              />
              <Text className="ml-1 text-xs font-semibold text-black">
                {formatTime(date)}
              </Text>
            </View>
            {reminder.priority && reminder.priority !== "Normal" ? (
              <View className="rounded-full bg-black/5 px-2.5 py-1">
                <Text className="text-[10px] font-bold text-black">{reminder.priority}</Text>
              </View>
            ) : null}
          </View>
        </View>
        <Text className="text-xl font-bold text-black">
          {reminder.title}
        </Text>
        {reminder.description ? (
          <Text numberOfLines={2} className="mt-1 text-sm text-black">
            {reminder.description}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
