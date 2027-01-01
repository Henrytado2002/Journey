import { Feather } from "@expo/vector-icons";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Palette } from "@/theme";

interface CompletionModalProps {
  visible: boolean;
  palette: Palette;
  initialReflection?: string;
  onReturn: (reflection: string) => void;
}

const confettiColors = ["#E73651", "#F5C45E", "#65C6A7", "#7CA7FF", "#FFFFFF"];

export default function CompletionModal({
  visible,
  palette,
  initialReflection = "",
  onReturn,
}: CompletionModalProps) {
  const [reflection, setReflection] = useState(initialReflection);
  const particles = useMemo(
    () =>
      Array.from({ length: 34 }, (_, index) => ({
        id: index,
        progress: new Animated.Value(0),
        left: `${Math.round(Math.random() * 94)}%` as `${number}%`,
        size: 5 + Math.round(Math.random() * 6),
        color: confettiColors[index % confettiColors.length],
        duration: 1300 + Math.round(Math.random() * 900),
        delay: Math.round(Math.random() * 420),
        rotation: Math.round(Math.random() * 500) - 250,
      })),
    [],
  );

  useEffect(() => {
    if (!visible) return;
    for (const particle of particles) {
      particle.progress.setValue(0);
      Animated.timing(particle.progress, {
        toValue: 1,
        duration: particle.duration,
        delay: particle.delay,
        useNativeDriver: true,
      }).start();
    }
  }, [particles, visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => onReturn(reflection)}
    >
      <View style={styles.backdrop}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {particles.map((particle) => (
            <Animated.View
              key={particle.id}
              style={[
                styles.confetti,
                {
                  left: particle.left,
                  width: particle.size,
                  height: particle.size * 1.5,
                  backgroundColor: particle.color,
                  opacity: particle.progress.interpolate({
                    inputRange: [0, 0.1, 0.8, 1],
                    outputRange: [0, 1, 1, 0],
                  }),
                  transform: [
                    {
                      translateY: particle.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-30, 850],
                      }),
                    },
                    {
                      rotate: particle.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: ["0deg", `${particle.rotation}deg`],
                      }),
                    },
                  ],
                },
              ]}
            />
          ))}
        </View>
        <View
          style={[styles.dialog, { backgroundColor: palette.surface }]}
          onStartShouldSetResponder={() => true}
        >
          <View style={[styles.badge, { backgroundColor: `${palette.accent}22` }]}>
            <Feather name="award" size={30} color={palette.accent} />
          </View>
          <Text style={[styles.title, { color: palette.text }]}>
            Parabéns! Concluíste o teu objetivo!
          </Text>
          <Text style={[styles.prompt, { color: palette.muted }]}>
            Como te fez sentir esta conquista?
          </Text>
          <TextInput
            value={reflection}
            onChangeText={setReflection}
            placeholder="Escreve aqui, se quiseres..."
            placeholderTextColor={palette.muted}
            multiline
            textAlignVertical="top"
            style={[
              styles.input,
              { backgroundColor: palette.input, color: palette.text },
            ]}
            maxLength={1000}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => onReturn(reflection)}
            style={[styles.button, { backgroundColor: palette.accent }]}
          >
            <Text style={[styles.buttonText, { color: palette.onAccent }]}>
              Voltar à página principal
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.78)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    overflow: "hidden",
  },
  confetti: {
    position: "absolute",
    top: 0,
    borderRadius: 2,
  },
  dialog: {
    width: "100%",
    borderRadius: 26,
    paddingHorizontal: 22,
    paddingVertical: 26,
    alignItems: "center",
  },
  badge: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  title: {
    fontSize: 22,
    lineHeight: 29,
    fontWeight: "800",
    textAlign: "center",
  },
  prompt: {
    fontSize: 14,
    marginTop: 10,
    marginBottom: 14,
  },
  input: {
    width: "100%",
    minHeight: 86,
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 12,
    marginBottom: 18,
  },
  button: {
    width: "100%",
    minHeight: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "800",
  },
});
