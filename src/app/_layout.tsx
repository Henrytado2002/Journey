import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useWindowDimensions, View } from "react-native";
import { FiitProvider, useFiit } from "@/providers";
import { usePalette } from "@/theme";

function AppShell() {
  const { height } = useWindowDimensions();
  const data = useFiit();
  const palette = usePalette(data.theme);

  return (
    <View style={{ flex: 1, paddingTop: height * 0.1, backgroundColor: palette.background }}>
      <StatusBar style={data.theme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="measurement" />
        <Stack.Screen name="measurements" />
        <Stack.Screen name="variables" />
        <Stack.Screen name="settings" />
      </Stack>
    </View>
  );
}

export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <FiitProvider>
        <AppShell />
      </FiitProvider>
    </GestureHandlerRootView>
  );
}
