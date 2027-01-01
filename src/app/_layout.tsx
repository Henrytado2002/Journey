import "../global.css";
import { Stack } from "expo-router";
import { GoalsProvider } from "@/providers";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GoalsProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="goal/[id]" />
        </Stack>
      </GoalsProvider>
    </GestureHandlerRootView>
  );
}
