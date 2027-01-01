import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CompletionModal from "@/components/CompletionModal";
import { GoalIcon } from "@/components/GoalCard";
import { Goal, useGoals } from "@/providers";
import { formatDate, getGoalProgress, getPalette } from "@/theme";

export default function GoalDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    goals,
    theme,
    updateCurrent,
    toggleSubtask,
    addSubtask,
    completeSingular,
    saveReflection,
    deleteGoal,
  } = useGoals();
  const goal = goals.find((item) => item.id === id);
  const completed = Boolean(goal?.completedAt);
  const palette = getPalette(theme);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [celebrationVisible, setCelebrationVisible] = useState(false);
  const [editProgressVisible, setEditProgressVisible] = useState(false);
  const [deleteMenuVisible, setDeleteMenuVisible] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [progressError, setProgressError] = useState("");
  const [subtaskText, setSubtaskText] = useState("");
  const [addingSubtask, setAddingSubtask] = useState(false);
  const [reflection, setReflection] = useState(goal?.reflection ?? "");

  useEffect(() => {
    if (goal?.completedAt) setReflection(goal.reflection);
  }, [goal?.completedAt, goal?.reflection]);

  const orderedSubtasks = useMemo(() => {
    if (!goal) return [];
    return [
      ...goal.subtasks.filter((task) => !task.completed),
      ...goal.subtasks.filter((task) => task.completed),
    ];
  }, [goal]);

  if (!goal) {
    return (
      <SafeAreaView style={[styles.safeArea, styles.missing, { backgroundColor: palette.background }]}>
        <Text style={[styles.title, { color: palette.text }]}>Objetivo não encontrado</Text>
        <Pressable onPress={() => router.replace("/(tabs)")}>
          <Text style={[styles.link, { color: palette.accent }]}>Voltar aos objetivos</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const progress = getGoalProgress(goal);

  const back = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)");
  };

  const saveProgress = () => {
    const value = Number(progressText.replace(",", "."));
    if (!Number.isFinite(value) || value < 0) {
      setProgressError("Introduz um número igual ou superior a zero.");
      return;
    }
    updateCurrent(goal.id, value);
    setEditProgressVisible(false);
    setProgressError("");
    const completedAfterUpdate =
      goal.start > goal.target ? value <= goal.target : value >= goal.target;
    if (completedAfterUpdate) setCelebrationVisible(true);
  };

  const onToggleSubtask = (subtaskId: string) => {
    if (completed) return;
    const allWillBeDone =
      goal.subtasks.length > 0 &&
      goal.subtasks.every((task) =>
        task.id === subtaskId ? !task.completed : task.completed,
      );
    toggleSubtask(goal.id, subtaskId);
    if (allWillBeDone) setCelebrationVisible(true);
  };

  const submitSubtask = () => {
    const title = subtaskText.trim();
    if (!title) return;
    addSubtask(goal.id, title);
    setSubtaskText("");
    setAddingSubtask(false);
  };

  const confirmDelete = () => {
    setDeleteMenuVisible(false);
    deleteGoal(goal.id);
    back();
  };

  const complete = () => {
    completeSingular(goal.id);
    setCelebrationVisible(true);
  };

  const detailInputStyle = [
    styles.input,
    { backgroundColor: palette.input, color: palette.text },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.background }]}>
      <StatusBar
        barStyle={theme === "dark" ? "light-content" : "dark-content"}
      />
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={back}
          style={styles.topButton}
        >
          <Feather name="chevron-left" size={27} color={palette.text} />
        </Pressable>
        <View style={styles.dateContainer}>
          <Text style={[styles.dateLabel, { color: palette.muted }]}>Criado em</Text>
          <Text style={[styles.date, { color: palette.text }]}>{formatDate(goal.createdAt)}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mais opções"
          onPress={() => setDeleteMenuVisible(true)}
          style={styles.topButton}
        >
          <Feather name="more-horizontal" size={24} color={palette.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.goalHeading}>
          <View style={[styles.goalIcon, { backgroundColor: `${palette.accent}22` }]}>
            {completed ? (
              <Feather name="check" size={24} color={palette.accent} />
            ) : (
              <GoalIcon name={goal.icon} size={24} color={palette.accent} />
            )}
          </View>
          <Text style={[styles.title, { color: palette.text }]}>{goal.title}</Text>
        </View>

        {completed ? (
          <Text style={[styles.completedDate, { color: palette.accent }]}>
            Concluído em {formatDate(goal.completedAt ?? goal.createdAt)}
          </Text>
        ) : null}

        {goal.description ? (
          <View style={styles.descriptionBlock}>
            <Text style={[styles.description, { color: palette.muted }]}>
              {goal.description.length > 200 && !descriptionExpanded
                ? `${goal.description.slice(0, 200).trimEnd()}…`
                : goal.description}
            </Text>
            {goal.description.length > 200 ? (
              <Pressable onPress={() => setDescriptionExpanded((expanded) => !expanded)}>
                <Text style={[styles.link, { color: palette.accent }]}>
                  {descriptionExpanded ? "Ler menos" : "Ler mais"}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {progress !== null ? (
          <View style={styles.progressSection}>
            <View style={styles.progressHeading}>
              <Text style={[styles.sectionLabel, { color: palette.text }]}>Progresso</Text>
              <Text style={[styles.progressPercent, { color: palette.accent }]}>{progress}%</Text>
            </View>
            <View style={[styles.progressTrack, { backgroundColor: `${palette.structure}55` }]}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${progress}%`, backgroundColor: palette.accent },
                ]}
              />
            </View>
          </View>
        ) : null}

        {goal.type === "numeric" ? (
          <View style={[styles.numericPanel, { backgroundColor: palette.surface }]}>
            <Text style={[styles.sectionLabel, { color: palette.muted }]}>O teu progresso</Text>
            <Pressable
              accessibilityRole={completed ? "text" : "button"}
              accessibilityLabel={completed ? "Progresso atual" : "Alterar progresso atual"}
              disabled={completed}
              onPress={() => {
                setProgressText(String(goal.current));
                setEditProgressVisible(true);
              }}
              style={styles.numericValueRow}
            >
              <Text style={[styles.currentValue, { color: palette.text }]}>
                {goal.current.toLocaleString("pt-PT")}
              </Text>
              <Text style={[styles.targetValue, { color: palette.muted }]}>
                /{goal.target.toLocaleString("pt-PT")}
                {goal.unit}
              </Text>
              {!completed ? (
                <Feather
                  name="edit-2"
                  size={16}
                  color={palette.accent}
                  style={styles.editIcon}
                />
              ) : null}
            </Pressable>
            {!completed ? (
              <Text style={[styles.hint, { color: palette.muted }]}>
                Toca no valor para atualizar
              </Text>
            ) : null}
            <Text style={[styles.hint, { color: palette.muted }]}>
              Começou em {goal.start.toLocaleString("pt-PT")}
            </Text>
          </View>
        ) : null}

        {goal.type === "discrete" ? (
          <View style={styles.subtasksSection}>
            <View style={styles.progressHeading}>
              <Text style={[styles.sectionLabel, { color: palette.text }]}>Subtarefas</Text>
              <Text style={[styles.progressPercent, { color: palette.muted }]}>
                {goal.subtasks.filter((task) => task.completed).length}/{goal.subtasks.length}
              </Text>
            </View>
            {orderedSubtasks.length ? (
              <View style={styles.taskList}>
                {orderedSubtasks.map((task) => (
                  <Pressable
                    key={task.id}
                    disabled={completed}
                    onPress={() => onToggleSubtask(task.id)}
                    style={[
                      styles.taskRow,
                      { backgroundColor: palette.surface },
                      task.completed && styles.completedTask,
                    ]}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        {
                          backgroundColor: task.completed ? palette.accent : "transparent",
                          borderColor: task.completed ? palette.accent : palette.structure,
                        },
                      ]}
                    >
                      {task.completed ? (
                        <Feather name="check" size={14} color={palette.onAccent} />
                      ) : null}
                    </View>
                    <Text
                      style={[
                        styles.taskText,
                        { color: task.completed ? palette.muted : palette.text },
                        task.completed && styles.strikethrough,
                      ]}
                    >
                      {task.title}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <Text style={[styles.emptyTaskText, { color: palette.muted }]}>
                Ainda não há subtarefas. Adiciona a primeira para começar.
              </Text>
            )}
            {!completed ? (
              addingSubtask ? (
                <View style={styles.addTaskRow}>
                  <TextInput
                    autoFocus
                    value={subtaskText}
                    onChangeText={setSubtaskText}
                    placeholder="Nome da subtarefa"
                    placeholderTextColor={palette.muted}
                    style={[detailInputStyle, styles.taskInput]}
                    onSubmitEditing={submitSubtask}
                    returnKeyType="done"
                    maxLength={120}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Guardar subtarefa"
                    onPress={submitSubtask}
                    style={[styles.smallAction, { backgroundColor: palette.accent }]}
                  >
                    <Feather name="check" size={20} color={palette.onAccent} />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Cancelar subtarefa"
                    onPress={() => {
                      setAddingSubtask(false);
                      setSubtaskText("");
                    }}
                    style={styles.smallAction}
                  >
                    <Feather name="x" size={20} color={palette.muted} />
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setAddingSubtask(true)}
                  style={[styles.addTaskButton, { borderColor: palette.accent }]}
                >
                  <Feather name="plus" size={18} color={palette.accent} />
                  <Text style={[styles.addTaskText, { color: palette.accent }]}>
                    Adicionar subtarefa
                  </Text>
                </Pressable>
              )
            ) : null}
          </View>
        ) : null}

        {goal.type === "singular" && !completed ? (
          <Pressable
            accessibilityRole="button"
            onPress={complete}
            style={styles.completeButton}
          >
            <Feather name="check" size={20} color="#FFFFFF" />
            <Text style={styles.completeButtonText}>Concluir objetivo</Text>
          </Pressable>
        ) : null}

        {completed ? (
          <View style={styles.reflectionSection}>
            <Text style={[styles.sectionLabel, { color: palette.text }]}>
              Como te sentiste?
            </Text>
            <TextInput
              value={reflection}
              onChangeText={setReflection}
              onBlur={() => saveReflection(goal.id, reflection)}
              placeholder="Regista aqui como foi esta conquista..."
              placeholderTextColor={palette.muted}
              multiline
              textAlignVertical="top"
              style={[detailInputStyle, styles.reflectionInput]}
              maxLength={1000}
            />
            <Pressable
              onPress={() => saveReflection(goal.id, reflection)}
              style={styles.saveReflectionButton}
            >
              <Text style={[styles.link, { color: palette.accent }]}>Guardar reflexão</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>

      <CompletionModal
        visible={celebrationVisible}
        palette={palette}
        initialReflection={goal.reflection}
        onReturn={(text) => {
          saveReflection(goal.id, text);
          setCelebrationVisible(false);
          router.replace("/(tabs)");
        }}
      />

      <Modal
        visible={editProgressVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setEditProgressVisible(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setEditProgressVisible(false)}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalKeyboard}
            pointerEvents="box-none"
          >
            <View
              style={[styles.editDialog, { backgroundColor: palette.surface }]}
              onStartShouldSetResponder={() => true}
            >
              <Text style={[styles.dialogTitle, { color: palette.text }]}>Atualizar progresso</Text>
              <TextInput
                autoFocus
                value={progressText}
                onChangeText={setProgressText}
                keyboardType="decimal-pad"
                placeholder="Valor atual"
                placeholderTextColor={palette.muted}
                style={detailInputStyle}
              />
              {progressError ? <Text style={styles.error}>{progressError}</Text> : null}
              <View style={styles.dialogActions}>
                <Pressable
                  onPress={() => setEditProgressVisible(false)}
                  style={[styles.dialogButton, { borderColor: palette.structure }]}
                >
                  <Text style={[styles.dialogButtonText, { color: palette.text }]}>Cancelar</Text>
                </Pressable>
                <Pressable
                  onPress={saveProgress}
                  style={[styles.dialogButton, { backgroundColor: palette.accent }]}
                >
                  <Text style={[styles.dialogButtonText, { color: palette.onAccent }]}>Guardar</Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Pressable>
      </Modal>

      <Modal
        visible={deleteMenuVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setDeleteMenuVisible(false)}
      >
        <Pressable
          style={styles.menuBackdrop}
          onPress={() => setDeleteMenuVisible(false)}
        >
          <View
            style={[styles.contextMenu, { backgroundColor: palette.surface }]}
            onStartShouldSetResponder={() => true}
          >
            <Text style={[styles.menuHeading, { color: palette.text }]}>Opções do objetivo</Text>
            <Pressable onPress={confirmDelete} style={styles.menuDelete}>
              <Feather name="trash-2" size={18} color={palette.accent} />
              <Text style={[styles.menuDeleteText, { color: palette.accent }]}>
                Apagar objetivo
              </Text>
            </Pressable>
            <Pressable onPress={() => setDeleteMenuVisible(false)} style={styles.menuCancel}>
              <Text style={[styles.link, { color: palette.muted }]}>Cancelar</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  missing: {
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  topBar: {
    height: 58,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  topButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  dateContainer: {
    flex: 1,
    alignItems: "center",
  },
  dateLabel: {
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1,
    fontWeight: "700",
  },
  date: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: 2,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 17,
    paddingBottom: 50,
  },
  goalHeading: {
    alignItems: "center",
    marginBottom: 13,
  },
  goalIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 27,
    fontWeight: "800",
    textAlign: "center",
    lineHeight: 34,
  },
  completedDate: {
    textAlign: "center",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 18,
  },
  descriptionBlock: {
    marginTop: 12,
    marginBottom: 25,
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
  },
  link: {
    fontSize: 14,
    fontWeight: "800",
  },
  progressSection: {
    marginTop: 6,
    marginBottom: 26,
  },
  progressHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: "800",
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: "800",
  },
  progressTrack: {
    height: 10,
    borderRadius: 8,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 8,
  },
  numericPanel: {
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 19,
    marginTop: 2,
  },
  numericValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 2,
  },
  currentValue: {
    fontSize: 48,
    lineHeight: 60,
    fontWeight: "400",
    letterSpacing: -1.5,
  },
  targetValue: {
    fontSize: 21,
    fontWeight: "500",
  },
  editIcon: {
    alignSelf: "center",
    marginLeft: 10,
  },
  hint: {
    fontSize: 12,
    marginTop: 1,
  },
  subtasksSection: {
    marginTop: 6,
  },
  taskList: {
    gap: 9,
    marginTop: 4,
  },
  taskRow: {
    minHeight: 54,
    borderRadius: 14,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
  },
  completedTask: {
    opacity: 0.7,
  },
  checkbox: {
    width: 23,
    height: 23,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  taskText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
  },
  strikethrough: {
    textDecorationLine: "line-through",
  },
  emptyTaskText: {
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
  },
  addTaskButton: {
    minHeight: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderStyle: "dashed",
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  addTaskText: {
    fontSize: 14,
    fontWeight: "800",
  },
  addTaskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 13,
  },
  taskInput: {
    flex: 1,
  },
  smallAction: {
    width: 38,
    height: 42,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  completeButton: {
    minHeight: 54,
    marginTop: 26,
    borderRadius: 16,
    backgroundColor: "#38A169",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  completeButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  reflectionSection: {
    marginTop: 25,
  },
  reflectionInput: {
    minHeight: 105,
    marginTop: 9,
  },
  saveReflectionButton: {
    alignSelf: "flex-end",
    paddingVertical: 10,
  },
  input: {
    minHeight: 46,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 15,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalKeyboard: {
    justifyContent: "center",
  },
  editDialog: {
    padding: 20,
    borderRadius: 20,
  },
  dialogTitle: {
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 14,
  },
  error: {
    color: "#FF7D87",
    fontSize: 12,
    marginTop: 7,
  },
  dialogActions: {
    flexDirection: "row",
    gap: 9,
    marginTop: 19,
  },
  dialogButton: {
    minHeight: 45,
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dialogButtonText: {
    fontSize: 14,
    fontWeight: "800",
  },
  menuBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "flex-end",
    justifyContent: "flex-start",
    paddingTop: 70,
    paddingRight: 14,
  },
  contextMenu: {
    width: 220,
    borderRadius: 16,
    padding: 13,
    elevation: 8,
  },
  menuHeading: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 5,
    paddingHorizontal: 5,
  },
  menuDelete: {
    minHeight: 43,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 5,
  },
  menuDeleteText: {
    fontSize: 14,
    fontWeight: "700",
  },
  menuCancel: {
    alignItems: "center",
    paddingVertical: 7,
  },
});
