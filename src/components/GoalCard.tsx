import { Feather, FontAwesome5 } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Goal } from "@/providers";
import { getGoalProgress, Palette, formatDate } from "@/theme";

type IconName = keyof typeof Feather.glyphMap;
type FontAwesome5Name = keyof typeof FontAwesome5.glyphMap;
type IconDefinition =
  | { family: "feather"; name: IconName }
  | { family: "fontAwesome5"; name: FontAwesome5Name };

const goalIcons: IconName[] = [
  "activity",
  "book-open",
  "briefcase",
  "check-circle",
  "dollar-sign",
  "droplet",
  "heart",
  "map-pin",
  "moon",
  "target",
  "trending-up",
  "users",
];

export function getGoalIcon(name: string): IconName {
  return goalIcons.includes(name as IconName) ? (name as IconName) : "target";
}

export function getGoalIconDefinition(name: string): IconDefinition {
  if (name === "dumbbell") return { family: "fontAwesome5", name: "dumbbell" };
  if (name === "motorcycle") return { family: "fontAwesome5", name: "motorcycle" };
  if (name === "car") return { family: "fontAwesome5", name: "car" };
  return { family: "feather", name: getGoalIcon(name) };
}

export function GoalIcon({
  name,
  size,
  color,
}: {
  name: string;
  size: number;
  color: string;
}) {
  const icon = getGoalIconDefinition(name);
  if (icon.family === "fontAwesome5") {
    return <FontAwesome5 name={icon.name} size={size} color={color} />;
  }
  return <Feather name={icon.name} size={size} color={color} />;
}

interface GoalCardProps {
  goal: Goal;
  palette: Palette;
  completed: boolean;
  onPress: () => void;
  dragHandle?: React.ReactNode;
}

export default function GoalCard({
  goal,
  palette,
  completed,
  onPress,
  dragHandle,
}: GoalCardProps) {
  const progress = getGoalProgress(goal);
  return (
    <View style={[styles.card, { backgroundColor: palette.surface }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Abrir objetivo ${goal.title}`}
        onPress={onPress}
        style={styles.main}
      >
        <View style={[styles.icon, { backgroundColor: `${palette.accent}22` }]}>
          {completed ? (
            <Feather name="check" size={20} color={palette.accent} />
          ) : (
            <GoalIcon name={goal.icon} size={20} color={palette.accent} />
          )}
        </View>
        <View style={styles.content}>
          <Text numberOfLines={1} style={[styles.title, { color: palette.text }]}>
            {goal.title}
          </Text>
          {completed ? (
            <Text style={[styles.meta, { color: palette.muted }]}>
              Concluído em {formatDate(goal.completedAt ?? goal.createdAt)}
            </Text>
          ) : progress === null ? (
            <Text style={[styles.meta, { color: palette.muted }]}>Objetivo singular</Text>
          ) : (
            <>
              <View style={styles.progressRow}>
                <View style={[styles.track, { backgroundColor: `${palette.structure}55` }]}>
                  <View
                    style={[
                      styles.fill,
                      { width: `${progress}%`, backgroundColor: palette.accent },
                    ]}
                  />
                </View>
                <Text style={[styles.percent, { color: palette.muted }]}>{progress}%</Text>
              </View>
            </>
          )}
        </View>
      </Pressable>
      {dragHandle}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 82,
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  main: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 7,
  },
  meta: {
    fontSize: 12,
    fontWeight: "500",
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: 8,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 8,
  },
  percent: {
    width: 40,
    textAlign: "right",
    fontSize: 12,
    fontWeight: "700",
  },
});
