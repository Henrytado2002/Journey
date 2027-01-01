import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type GoalType = "numeric" | "discrete" | "singular";
export type ThemeName = "dark" | "light";

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  icon: string;
  type: GoalType;
  start: number;
  target: number;
  unit: string;
  current: number;
  subtasks: Subtask[];
  createdAt: string;
  completedAt: string | null;
  reflection: string;
}

interface StoredData {
  goals: Goal[];
  activeOrder: string[];
  completedOrder: string[];
  theme: ThemeName;
}

interface NewGoal {
  title: string;
  description: string;
  icon: string;
  type: GoalType;
  start: number;
  target: number;
  unit: string;
}

interface GoalsContextValue {
  goals: Goal[];
  activeGoals: Goal[];
  completedGoals: Goal[];
  theme: ThemeName;
  ready: boolean;
  createGoal: (goal: NewGoal) => void;
  reorderGoals: (completed: boolean, ids: string[]) => void;
  updateCurrent: (id: string, value: number) => void;
  toggleSubtask: (goalId: string, subtaskId: string) => void;
  addSubtask: (goalId: string, title: string) => void;
  completeSingular: (id: string) => void;
  saveReflection: (id: string, reflection: string) => void;
  deleteGoal: (id: string) => void;
  clearGoals: () => void;
  setTheme: (theme: ThemeName) => void;
}

const STORAGE_KEY = "@journey/goals-v1";
const ThemeContext = createContext<GoalsContextValue | null>(null);

function orderGoals(goals: Goal[], ids: string[]) {
  const byId = new Map(goals.map((goal) => [goal.id, goal]));
  const ordered = ids.flatMap((id) => {
    const goal = byId.get(id);
    return goal ? [goal] : [];
  });
  const seen = new Set(ordered.map((goal) => goal.id));
  return [...ordered, ...goals.filter((goal) => !seen.has(goal.id))];
}

function goalIsComplete(goal: Goal) {
  if (goal.type === "numeric") {
    return goal.start > goal.target
      ? goal.current <= goal.target
      : goal.current >= goal.target;
  }
  if (goal.type === "discrete") {
    return goal.subtasks.length > 0 && goal.subtasks.every((task) => task.completed);
  }
  return Boolean(goal.completedAt);
}

export function GoalsProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<StoredData>({
    goals: [],
    activeOrder: [],
    completedOrder: [],
    theme: "dark",
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!stored || !active) return;
        const parsed = JSON.parse(stored) as Partial<StoredData>;
        if (!Array.isArray(parsed.goals)) {
          throw new Error("Os dados guardados dos objetivos têm um formato inválido.");
        }
        const goals = (parsed.goals as Goal[]).map((goal) => ({
          ...goal,
          start: Number.isFinite(goal.start) ? goal.start : 0,
        }));
        setData({
          goals,
          activeOrder: Array.isArray(parsed.activeOrder)
            ? parsed.activeOrder
            : goals.filter((goal) => !goal.completedAt).map((goal) => goal.id),
          completedOrder: Array.isArray(parsed.completedOrder)
            ? parsed.completedOrder
            : goals.filter((goal) => goal.completedAt).map((goal) => goal.id),
          theme: parsed.theme === "light" ? "light" : "dark",
        });
      })
      .catch((error: unknown) => {
        console.error("Não foi possível carregar os objetivos guardados.", error);
      })
      .finally(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch((error: unknown) => {
      console.error("Não foi possível guardar os objetivos.", error);
    });
  }, [data, ready]);

  const value = useMemo<GoalsContextValue>(() => {
    const active = data.goals.filter((goal) => !goal.completedAt);
    const completed = data.goals.filter((goal) => Boolean(goal.completedAt));

    const updateGoal = (id: string, transform: (goal: Goal) => Goal) => {
      setData((current) => {
        const previous = current.goals.find((goal) => goal.id === id);
        if (!previous) return current;
        const updated = transform(previous);
        if (previous.completedAt || updated.completedAt || !goalIsComplete(updated)) {
          return {
            ...current,
            goals: current.goals.map((goal) => (goal.id === id ? updated : goal)),
          };
        }
        const completedGoal = { ...updated, completedAt: new Date().toISOString() };
        return {
          ...current,
          goals: current.goals.map((goal) => (goal.id === id ? completedGoal : goal)),
          activeOrder: current.activeOrder.filter((goalId) => goalId !== id),
          completedOrder: [id, ...current.completedOrder.filter((goalId) => goalId !== id)],
        };
      });
    };

    return {
      goals: data.goals,
      activeGoals: orderGoals(active, data.activeOrder),
      completedGoals: orderGoals(completed, data.completedOrder),
      theme: data.theme,
      ready,
      createGoal: (input) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const goal: Goal = {
          ...input,
          id,
          current: input.start,
          subtasks: [],
          createdAt: new Date().toISOString(),
          completedAt: null,
          reflection: "",
        };
        setData((current) => ({
          ...current,
          goals: [goal, ...current.goals],
          activeOrder: [id, ...current.activeOrder],
        }));
      },
      reorderGoals: (isCompleted, ids) => {
        setData((current) =>
          isCompleted
            ? { ...current, completedOrder: ids }
            : { ...current, activeOrder: ids },
        );
      },
      updateCurrent: (id, currentValue) =>
        updateGoal(id, (goal) => ({ ...goal, current: Math.max(0, currentValue) })),
      toggleSubtask: (goalId, subtaskId) =>
        updateGoal(goalId, (goal) => ({
          ...goal,
          subtasks: goal.subtasks.map((task) =>
            task.id === subtaskId ? { ...task, completed: !task.completed } : task,
          ),
        })),
      addSubtask: (goalId, title) =>
        updateGoal(goalId, (goal) => ({
          ...goal,
          subtasks: [
            ...goal.subtasks,
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              title,
              completed: false,
            },
          ],
        })),
      completeSingular: (id) =>
        setData((current) => {
          const goal = current.goals.find((item) => item.id === id);
          if (!goal || goal.completedAt || goal.type !== "singular") return current;
          return {
            ...current,
            goals: current.goals.map((item) =>
              item.id === id ? { ...item, completedAt: new Date().toISOString() } : item,
            ),
            activeOrder: current.activeOrder.filter((goalId) => goalId !== id),
            completedOrder: [id, ...current.completedOrder.filter((goalId) => goalId !== id)],
          };
        }),
      saveReflection: (id, reflection) =>
        setData((current) => ({
          ...current,
          goals: current.goals.map((goal) =>
            goal.id === id && goal.completedAt ? { ...goal, reflection } : goal,
          ),
        })),
      deleteGoal: (id) =>
        setData((current) => ({
          ...current,
          goals: current.goals.filter((goal) => goal.id !== id),
          activeOrder: current.activeOrder.filter((goalId) => goalId !== id),
          completedOrder: current.completedOrder.filter((goalId) => goalId !== id),
        })),
      clearGoals: () =>
        setData((current) => ({
          ...current,
          goals: [],
          activeOrder: [],
          completedOrder: [],
        })),
      setTheme: (theme) => setData((current) => ({ ...current, theme })),
    };
  }, [data, ready]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useGoals() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useGoals deve ser usado dentro de GoalsProvider.");
  return context;
}
