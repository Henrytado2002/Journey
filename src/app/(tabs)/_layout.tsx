import { Feather } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { useGoals } from "@/providers";
import { getPalette } from "@/theme";

export default function TabLayout() {
  const { theme } = useGoals();
  const palette = getPalette(theme);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.accent,
        tabBarInactiveTintColor: palette.muted,
        tabBarStyle: {
          height: 76,
          paddingTop: 9,
          paddingBottom: 12,
          backgroundColor: palette.surface,
          borderTopColor: `${palette.structure}44`,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "A decorrer",
          tabBarIcon: ({ color, size }) => (
            <Feather
              name="target"
              color={typeof color === "string" ? color : palette.muted}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="completed"
        options={{
          title: "Concluídos",
          tabBarIcon: ({ color, size }) => (
            <Feather
              name="check-circle"
              color={typeof color === "string" ? color : palette.muted}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Definições",
          tabBarIcon: ({ color, size }) => (
            <Feather
              name="settings"
              color={typeof color === "string" ? color : palette.muted}
              size={size}
            />
          ),
        }}
      />
    </Tabs>
  );
}
