import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";

interface Props {
  title: string;
  palette: {
    background: string;
    text: string;
    muted: string;
    primary: string;
  };
}

export function ScreenHeader({ title, palette }: Props) {
  const router = useRouter();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 16,
        backgroundColor: palette.background,
      }}
    >
      <Pressable
        onPress={() => router.back()}
        accessibilityLabel="Retroceder"
        style={{ width: 44, height: 44, justifyContent: "center" }}
      >
        <Ionicons name="chevron-back" size={32} color={palette.text} />
      </Pressable>
      <Text style={{ color: palette.text, fontSize: 24, fontWeight: "800", marginLeft: 8 }}>
        {title}
      </Text>
    </View>
  );
}
