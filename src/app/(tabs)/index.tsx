import { Feather } from "@expo/vector-icons";
import ReorderableList, {
  reorderItems,
  useReorderableDrag,
} from "react-native-reorderable-list";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CreateGoalModal from "@/components/CreateGoalModal";
import GoalCard from "@/components/GoalCard";
import { Goal, useGoals } from "@/providers";
import { getPalette } from "@/theme";

export default function ActiveGoalsScreen() {
  const router = useRouter();
  const { activeGoals, reorderGoals, theme } = useGoals();
  const [createVisible, setCreateVisible] = useState(false);
  const palette = getPalette(theme);

  const renderGoal = ({ item }: { item: Goal }) => (
    <GoalCard
      goal={item}
      palette={palette}
      completed={false}
      onPress={() => router.push(`/goal/${item.id}`)}
      dragHandle={<DragHandle title={item.title} palette={palette} />}
    />
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.background }]}>
      <StatusBar
        barStyle={theme === "dark" ? "light-content" : "dark-content"}
      />
      <ReorderableList
        data={activeGoals}
        keyExtractor={(goal) => goal.id}
        renderItem={renderGoal}
        onReorder={({ from, to }) =>
          reorderGoals(false, reorderItems(activeGoals, from, to).map((goal) => goal.id))
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={[styles.eyebrow, { color: palette.accent }]}>A TUA JORNADA</Text>
            <Text style={[styles.title, { color: palette.text }]}>Objetivos abertos</Text>
            <Text style={[styles.subtitle, { color: palette.muted }]}>
              Um passo de cada vez. Continua a avançar.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={[styles.emptyIcon, { backgroundColor: `${palette.accent}20` }]}>
              <Feather name="sun" size={27} color={palette.accent} />
            </View>
            <Text style={[styles.emptyTitle, { color: palette.text }]}>Começa por aqui</Text>
            <Text style={[styles.emptyText, { color: palette.muted }]}>
              Cria o teu primeiro objetivo e acompanha cada conquista.
            </Text>
          </View>
        }
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Criar objetivo"
        onPress={() => setCreateVisible(true)}
        style={[styles.fab, { backgroundColor: palette.accent }]}
      >
        <Feather name="plus" size={25} color={palette.onAccent} />
      </Pressable>
      <CreateGoalModal
        visible={createVisible}
        palette={palette}
        onClose={() => setCreateVisible(false)}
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
    paddingBottom: 126,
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
  fab: {
    position: "absolute",
    right: 22,
    bottom: 91,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.24,
    shadowRadius: 8,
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
