import { Feather } from "@expo/vector-icons";
import ReorderableList, {
  reorderItems,
  useReorderableDrag,
} from "react-native-reorderable-list";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GoalCard from "@/components/GoalCard";
import { Goal, useGoals } from "@/providers";
import { getPalette } from "@/theme";

export default function CompletedGoalsScreen() {
  const router = useRouter();
  const { completedGoals, reorderGoals, theme } = useGoals();
  const palette = getPalette(theme);

  const renderGoal = ({ item }: { item: Goal }) => (
    <GoalCard
      goal={item}
      palette={palette}
      completed
      onPress={() => router.push(`/goal/${item.id}`)}
      dragHandle={<DragHandle title={item.title} palette={palette} />}
    />
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.background }]}>
      <ReorderableList
        data={completedGoals}
        keyExtractor={(goal) => goal.id}
        renderItem={renderGoal}
        onReorder={({ from, to }) =>
          reorderGoals(true, reorderItems(completedGoals, from, to).map((goal) => goal.id))
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={[styles.eyebrow, { color: palette.accent }]}>CADA PASSO CONTA</Text>
            <Text style={[styles.title, { color: palette.text }]}>Objetivos concluídos</Text>
            <Text style={[styles.subtitle, { color: palette.muted }]}>
              Olha para trás e celebra o caminho que fizeste.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={[styles.emptyIcon, { backgroundColor: `${palette.accent}20` }]}>
              <Feather name="award" size={27} color={palette.accent} />
            </View>
            <Text style={[styles.emptyTitle, { color: palette.text }]}>As conquistas vêm aí</Text>
            <Text style={[styles.emptyText, { color: palette.muted }]}>
              Quando terminares um objetivo, vais encontrá-lo aqui.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  listContent: {
    paddingTop: 16,
    paddingBottom: 28,
    flexGrow: 1,
  },
  header: {
    paddingHorizontal: 22,
    paddingBottom: 22,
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
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 7,
    fontSize: 14,
    lineHeight: 20,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 42,
    paddingTop: 54,
  },
  emptyIcon: {
    width: 62,
    height: 62,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: "800",
  },
  emptyText: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  dragHandle: {
    width: 42,
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: "rgba(194,194,194,0.25)",
  },
});

function DragHandle({
  title,
  palette,
}: {
  title: string;
  palette: ReturnType<typeof getPalette>;
}) {
  const drag = useReorderableDrag();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Arrastar objetivo ${title}`}
      onLongPress={drag}
      delayLongPress={140}
      hitSlop={4}
      style={styles.dragHandle}
    >
      <Feather name="menu" size={18} color={palette.muted} />
    </Pressable>
  );
}
