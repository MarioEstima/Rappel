import React from "react";
import { Animated, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { Header } from "@/components/ui/header";
import { GreetingSection } from "@/components/ui/home/greeting-section";
import { HomeReminderCards, HomeTabs, ReminderFilter } from "@/components/ui/home/home-tabs";
import { CreateReminderSheet } from "@/components/ui/create-reminder-sheet";
import { FAB } from "@/components/ui/fab";
import { Colors } from "@/constants/theme";
import { useReminders } from "@/hooks/use-reminders";
import { isSameDay } from "@/utils/date";

export default function HomeScreen() {
  const router = useRouter();
  const sheet = React.useRef<BottomSheetModal>(null);
  const [scrollY] = React.useState(() => new Animated.Value(0));
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);
  const [filter, setFilter] = React.useState<ReminderFilter | null>(null);
  const { reminders, isReady, createReminder } = useReminders();
  const activeReminders = reminders.filter((reminder) => !reminder.done);
  const homeFilter = filter ?? (reminders.length > 0 && activeReminders.length === 0 ? "Feito" : "Ativo");

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      className="flex-1 bg-background"
    >
      <Header />
      <Animated.ScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 30,
          backgroundColor: Colors.surface,
        }}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true },
        )}
      >
        <GreetingSection scrollY={scrollY} reminders={reminders} />
        <View className="bg-background">
          <HomeTabs
            reminders={reminders}
            filter={homeFilter}
            selectedDate={selectedDate}
            onFilterChange={setFilter}
            onSelectDate={(date) => {
              if (date === null) {
                setSelectedDate(null);
                return;
              }
              setSelectedDate((current) => current && isSameDay(current, date) ? null : date);
            }}
          />
        </View>
        <HomeReminderCards
          reminders={reminders}
          isReady={isReady}
          filter={homeFilter}
          selectedDate={selectedDate}
          onOpen={(id) => router.push(`/reminder/${id}`)}
        />
      </Animated.ScrollView>
      <View className="absolute bottom-8 self-center">
        <FAB disabled={!isReady} onPress={() => sheet.current?.present()} />
      </View>
      <CreateReminderSheet
        ref={sheet}
        onCreate={async (reminder) => {
          await createReminder(reminder);
          setSelectedDate(null);
          setFilter("Ativo");
        }}
      />
    </SafeAreaView>
  );
}
