import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { GoalType, useGoals } from "@/providers";
import { GoalIcon } from "@/components/GoalCard";
import { Palette } from "@/theme";

const iconOptions = [
  "activity",
  "book-open",
  "briefcase",
  "dumbbell",
  "motorcycle",
  "car",
  "dollar-sign",
  "droplet",
  "heart",
  "map-pin",
  "moon",
  "target",
  "trending-up",
  "users",
] as const;

const typeOptions: { value: GoalType; label: string }[] = [
  { value: "numeric", label: "Numérico" },
  { value: "discrete", label: "Discreto" },
  { value: "singular", label: "Singular" },
];

interface CreateGoalModalProps {
  visible: boolean;
  palette: Palette;
  onClose: () => void;
}

export default function CreateGoalModal({
  visible,
  palette,
  onClose,
}: CreateGoalModalProps) {
  const { createGoal } = useGoals();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<GoalType>("numeric");
  const [start, setStart] = useState("");
  const [target, setTarget] = useState("");
  const [unit, setUnit] = useState("");
  const [icon, setIcon] = useState<string>("target");
  const [iconListOpen, setIconListOpen] = useState(false);
  const [error, setError] = useState("");
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  React.useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const showSubscription = Keyboard.addListener(showEvent, (event) => {
      setKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener(hideEvent, () => {
      setKeyboardVisible(false);
    });
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const create = () => {
    const trimmedTitle = title.trim();
    const parsedTarget = Number(target);
    const parsedStart = Number(start);
    if (!trimmedTitle) {
      setError("Escreve um título para o objetivo.");
      return;
    }
    if (type === "numeric" && !Number.isFinite(parsedTarget)) {
      setError("Define um número de objetivo válido.");
      return;
    }
    if (type === "numeric" && (!start.trim() || !Number.isFinite(parsedStart))) {
      setError("Define um número inicial válido.");
      return;
    }
    createGoal({
      title: trimmedTitle,
      description: description.trim(),
      icon,
      type,
      start: type === "numeric" ? parsedStart : 0,
      target: type === "numeric" ? parsedTarget : 0,
      unit: type === "numeric" ? unit.trim() : "",
    });
    onClose();
  };

  const inputStyle = [styles.input, { backgroundColor: palette.input, color: palette.text }];
  const labelStyle = [styles.label, { color: palette.text }];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <KeyboardAvoidingView
          behavior={undefined}
          style={[
            styles.keyboard,
            keyboardVisible && styles.keyboardActive,
          ]}
          keyboardVerticalOffset={0}
          pointerEvents="box-none"
        >
          <View
            style={[
              styles.dialog,
              { backgroundColor: palette.surface },
            ]}
            onStartShouldSetResponder={() => true}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
              automaticallyAdjustKeyboardInsets
            >
              <Text style={[styles.heading, { color: palette.text }]}>Novo objetivo</Text>

              <Text style={labelStyle}>Título</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Ex.: Ler mais livros"
                placeholderTextColor={palette.muted}
                style={inputStyle}
                maxLength={80}
                returnKeyType="next"
              />

              <Text style={labelStyle}>Descrição</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="O que queres alcançar?"
                placeholderTextColor={palette.muted}
                style={[inputStyle, styles.multiline]}
                multiline
                textAlignVertical="top"
                maxLength={1500}
              />

              <Text style={labelStyle}>Ícone</Text>
              <Pressable
                onPress={() => setIconListOpen((open) => !open)}
                style={[styles.iconDropdown, { backgroundColor: palette.input }]}
              >
                <GoalIcon name={icon} size={19} color={palette.accent} />
                <Text style={[styles.dropdownText, { color: palette.text }]}>
                  Escolher ícone
                </Text>
                <Feather
                  name={iconListOpen ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={palette.muted}
                />
              </Pressable>
              {iconListOpen && (
                <View style={[styles.iconGrid, { backgroundColor: palette.input }]}>
                  {iconOptions.map((option) => (
                    <Pressable
                      key={option}
                      accessibilityRole="button"
                      accessibilityLabel={`Selecionar ícone ${option}`}
                      onPress={() => {
                        setIcon(option);
                        setIconListOpen(false);
                      }}
                      style={[
                        styles.iconOption,
                        option === icon && { backgroundColor: `${palette.accent}35` },
                      ]}
                    >
                      <GoalIcon name={option} size={20} color={palette.accent} />
                    </Pressable>
                  ))}
                </View>
              )}

              <Text style={labelStyle}>Tipo de objetivo</Text>
              <View style={styles.typeRow}>
                {typeOptions.map((option) => (
                  <Pressable
                    key={option.value}
                    onPress={() => setType(option.value)}
                    style={[
                      styles.typeButton,
                      {
                        borderColor: type === option.value ? palette.accent : palette.structure,
                        backgroundColor:
                          type === option.value ? `${palette.accent}20` : "transparent",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.typeText,
                        { color: type === option.value ? palette.accent : palette.text },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {type === "numeric" && (
                <>
                  <Text style={labelStyle}>Número inicial</Text>
                  <TextInput
                    value={start}
                    onChangeText={setStart}
                    placeholder="Ex.: 1400"
                    placeholderTextColor={palette.muted}
                    style={inputStyle}
                    keyboardType="decimal-pad"
                  />
                  <Text style={labelStyle}>Número do objetivo</Text>
                  <TextInput
                    value={target}
                    onChangeText={setTarget}
                    placeholder="Ex.: 1400"
                    placeholderTextColor={palette.muted}
                    style={inputStyle}
                    keyboardType="decimal-pad"
                  />
                  <Text style={labelStyle}>Unidade (opcional)</Text>
                  <TextInput
                    value={unit}
                    onChangeText={setUnit}
                    placeholder="Ex.: $, km, páginas"
                    placeholderTextColor={palette.muted}
                    style={inputStyle}
                    maxLength={15}
                  />
                </>
              )}

              {error ? <Text style={styles.error}>{error}</Text> : null}
              <View style={styles.actions}>
                <Pressable
                  onPress={onClose}
                  style={[styles.actionButton, { borderColor: palette.structure }]}
                >
                  <Text style={[styles.actionText, { color: palette.text }]}>Cancelar</Text>
                </Pressable>
                <Pressable
                  onPress={create}
                  style={[styles.actionButton, { backgroundColor: palette.accent }]}
                >
                  <Text style={[styles.actionText, { color: palette.onAccent }]}>Criar</Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.64)",
    justifyContent: "flex-end",
    paddingHorizontal: 18,
    paddingBottom: Platform.OS === "ios" ? 20 : 12,
    paddingTop: 28,
  },
  keyboard: {
    height: "92%",
    maxHeight: "92%",
    width: "100%",
  },
  keyboardActive: {
    height: "45%",
    maxHeight: "45%",
    justifyContent: "flex-start",
    position: "absolute",
    top: "10%",
    left: 18,
    right: 18,
    width: "auto",
  },
  dialog: {
    height: "100%",
    maxHeight: "100%",
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 22,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  heading: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 17,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 7,
    marginTop: 12,
  },
  input: {
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 15,
  },
  multiline: {
    height: 78,
  },
  iconDropdown: {
    minHeight: 46,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
  },
  dropdownText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
  },
  iconGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderRadius: 12,
    marginTop: 6,
    padding: 6,
  },
  iconOption: {
    width: "14.28%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  typeRow: {
    flexDirection: "row",
    gap: 7,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 11,
    alignItems: "center",
  },
  typeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  error: {
    color: "#FF7D87",
    fontSize: 13,
    marginTop: 12,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 22,
  },
  actionButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: {
    fontSize: 15,
    fontWeight: "800",
  },
});
