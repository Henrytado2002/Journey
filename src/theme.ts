import { ThemeName } from "./providers";

export interface Palette {
  background: string;
  surface: string;
  raised: string;
  accent: string;
  structure: string;
  text: string;
  muted: string;
  onAccent: string;
  input: string;
}

const palettes: Record<ThemeName, Palette> = {
  dark: {
    background: "#333333",
    surface: "#3D3D3D",
    raised: "#484848",
    accent: "#E73651",
    structure: "#C2C2C2",
    text: "#FFFFFF",
    muted: "#C2C2C2",
    onAccent: "#FFFFFF",
    input: "#484848",
  },
  light: {
    background: "#E5E1DC",
    surface: "#F1EEE9",
    raised: "#D8D1C8",
    accent: "#A89B8C",
    structure: "#A89B8C",
    text: "#28231F",
    muted: "#625A52",
    onAccent: "#FFFFFF",
    input: "#D8D1C8",
  },
};

export function getPalette(theme: ThemeName) {
  return palettes[theme];
}

export function getGoalProgress(goal: {
  type: string;
  start: number;
  current: number;
  target: number;
  subtasks: { completed: boolean }[];
}) {
  if (goal.type === "numeric") {
    const distance = goal.start - goal.target;
    if (distance === 0) return goal.current === goal.target ? 100 : 0;
    const traveled = goal.start > goal.target
      ? goal.start - goal.current
      : goal.current - goal.start;
    return Math.max(0, Math.min(100, Math.round((traveled / Math.abs(distance)) * 100)));
  }
  if (goal.type === "discrete") {
    return goal.subtasks.length
      ? Math.round((goal.subtasks.filter((task) => task.completed).length / goal.subtasks.length) * 100)
      : 0;
  }
  return null;
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("pt-PT", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
