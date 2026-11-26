import "../global.css";
import React, { useEffect } from "react";
import { router, Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import {
  useFonts,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from "@expo-google-fonts/manrope";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as SplashScreen from "expo-splash-screen";
import * as Notifications from "expo-notifications";
import { StatusBar } from "expo-status-bar";
import { Colors } from "@/constants/theme";
import { RemindersProvider } from "@/hooks/use-reminders";
import { ProfileProvider } from "@/hooks/use-profile";

SplashScreen.preventAutoHideAsync();

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

function useReminderNotificationNavigation() {
  const handledResponse = React.useRef<string | null>(null);

  useEffect(() => {
    if (Platform.OS === "web") return;
    const openReminder = (response: Notifications.NotificationResponse) => {
      const reminderId = response.notification.request.content.data?.reminderId;
      if (typeof reminderId !== "string") return;
      const responseKey = `${response.notification.request.identifier}:${response.actionIdentifier}`;
      if (handledResponse.current === responseKey) return;
      handledResponse.current = responseKey;
      router.push({ pathname: "/reminder/[id]", params: { id: reminderId } });
      Notifications.clearLastNotificationResponse();
    };

    void Notifications.getLastNotificationResponseAsync().then((response: Notifications.NotificationResponse | null) => {
      if (response) openReminder(response);
    });
    const subscription = Notifications.addNotificationResponseReceivedListener(openReminder);
    return () => subscription.remove();
  }, []);
}

export default function RootLayout() {
  useReminderNotificationNavigation();
  const [loaded, error] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
    ...MaterialIcons.font,
  });
  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);
  if (!loaded && !error) return null;
  return (
    <GestureHandlerRootView
      style={{ flex: 1, backgroundColor: Colors.background }}
    >
      <SafeAreaProvider>
        <BottomSheetModalProvider>
          <RemindersProvider>
            <ProfileProvider>
              <StatusBar style="light" />
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: Colors.background },
                }}
              >
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="settings" options={{ presentation: "modal" }} />
                <Stack.Screen
                  name="reminder/[id]"
                  options={{ presentation: "modal" }}
                />
              </Stack>
            </ProfileProvider>
          </RemindersProvider>
        </BottomSheetModalProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
