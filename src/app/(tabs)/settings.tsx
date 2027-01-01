import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemeName, useGoals } from "@/providers";
import { getPalette } from "@/theme";

export default function SettingsScreen() {
  const { theme, setTheme, clearGoals } = useGoals();
  const palette = getPalette(theme);

  const confirmClear = () => {
    Alert.alert(
      "Apagar todos os objetivos?",
      "Esta ação remove todos os objetivos e não pode ser desfeita.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Apagar tudo", style: "destructive", onPress: clearGoals },
      ],
    );
  };

  const themeOption = (value: ThemeName, label: string, icon: "moon" | "sun") => (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: theme === value }}
      onPress={() => setTheme(value)}
      style={[
        styles.option,
        {
          backgroundColor: theme === value ? `${palette.accent}20` : palette.surface,
          borderColor: theme === value ? palette.accent : `${palette.structure}55`,
        },
      ]}
    >
      <View style={styles.optionTitle}>
        <Feather name={icon} size={19} color={theme === value ? palette.accent : palette.muted} />
        <Text style={[styles.optionText, { color: palette.text }]}>{label}</Text>
      </View>
      {theme === value ? <Feather name="check-circle" size={19} color={palette.accent} /> : null}
    </Pressable>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.background }]}>
      <View style={styles.content}>
        <Text style={[styles.eyebrow, { color: palette.accent }]}>PERSONALIZAÇÃO</Text>
        <Text style={[styles.title, { color: palette.text }]}>Definições</Text>

        <View style={[styles.section, { borderBottomColor: `${palette.structure}44` }]}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Aparência</Text>
          <Text style={[styles.description, { color: palette.muted }]}>
            Escolhe o tema que preferes usar.
          </Text>
          <View style={styles.options}>
            {themeOption("dark", "Tema escuro", "moon")}
            {themeOption("light", "Tema claro", "sun")}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Dados</Text>
          <Text style={[styles.description, { color: palette.muted }]}>
            Os teus objetivos são guardados apenas neste dispositivo.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={confirmClear}
            style={[styles.deleteButton, { borderColor: palette.accent }]}
          >
            <Feather name="trash-2" size={18} color={palette.accent} />
            <Text style={[styles.deleteText, { color: palette.accent }]}>
              Apagar todos os objetivos
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 25,
  },
  eyebrow: {
    fontSize: 11,
    letterSpacing: 2.2,
    fontWeight: "800",
    marginBottom: 7,
  },
  title: {
    fontSize: 29,
    fontWeight: "800",
    marginBottom: 28,
  },
  section: {
    paddingBottom: 24,
    marginBottom: 23,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
    marginBottom: 15,
  },
  options: {
    gap: 9,
  },
  option: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  optionTitle: {
    flexDirection: "row",
    alignItems: "center",
  },
  optionText: {
    marginLeft: 11,
    fontSize: 14,
    fontWeight: "700",
  },
  deleteButton: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  deleteText: {
    fontSize: 14,
    fontWeight: "800",
  },
});
