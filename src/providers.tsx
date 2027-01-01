import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type ThemeName = "dark" | "light";
export type MetricKey = "weight" | "bodyFat" | "muscle" | "waist";

export interface Measurement {
  id: string;
  date: string;
  weight: number | null;
  bodyFat: number | null;
  muscle: number | null;
  waist: number | null;
}

export interface PlanInputs {
  height: number;
  age: number;
  sex: "Male" | "Female";
  baseActivityFactor: number;
  runsPerWeek: number;
  distancePerRun: number;
  netRunningCost: number;
  bodyweightSessionsPerWeek: number;
  energyPerBodyweightSession: number;
  dailyCalorieDeficit: number;
  proteinTarget: number;
  fatTarget: number;
  energyPerKgBodyFat: number;
  realismFactor: number;
  tdeeDropPerKgLost: number;
  minimumIntakeFloor: number;
  waistLossPerKgFatLost: number;
  startingWaist: number;
}

export interface Goals {
  weight: number;
  bodyFat: number;
  muscle: number;
  waist: number;
}

interface StoredData {
  measurements: Measurement[];
  inputs: PlanInputs;
  goals: Goals;
  theme: ThemeName;
  achievedTargets: string[];
}

interface FiitContextValue extends StoredData {
  ready: boolean;
  addMeasurement: (measurement: Omit<Measurement, "id">) => Promise<MetricKey[]>;
  updateMeasurement: (id: string, measurement: Omit<Measurement, "id">) => void;
  deleteMeasurement: (id: string) => void;
  importData: (measurements: Measurement[], inputs?: PlanInputs, goals?: Goals) => void;
  setTheme: (theme: ThemeName) => void;
  updateInputs: (inputs: PlanInputs) => void;
  updateGoals: (goals: Goals) => void;
  markTargetAchieved: (key: MetricKey, target: number) => void;
  exportMeasurements: () => Measurement[];
}

const STORAGE_KEY = "@fiit/data-v1";

const seedMeasurements: Measurement[] = [
  { id: "start", date: "2026-10-02", weight: 109, bodyFat: 23.5, muscle: 38, waist: 119 },
  { id: "w1", date: "2026-10-16", weight: 108, bodyFat: 23, muscle: 38.3, waist: 118 },
  { id: "w2", date: "2026-10-23", weight: 106.6, bodyFat: 22.3, muscle: 38.6, waist: 116 },
  { id: "w3", date: "2026-10-30", weight: 105.5, bodyFat: 21.7, muscle: 38.7, waist: 114 },
  { id: "w4", date: "2026-11-06", weight: 103.9, bodyFat: 20.8, muscle: 39, waist: 114 },
  { id: "w5", date: "2026-11-13", weight: 103.7, bodyFat: 20.8, muscle: 39.1, waist: 113 },
  { id: "w6", date: "2026-11-20", weight: 104.7, bodyFat: 21.3, muscle: 38.9, waist: 113 },
  { id: "w7", date: "2026-11-27", weight: 103.4, bodyFat: 20.6, muscle: 39.1, waist: 110 },
  { id: "w8", date: "2026-11-28", weight: 102.7, bodyFat: 20.3, muscle: 39.2, waist: null },
];

const defaultInputs: PlanInputs = {
  height: 180,
  age: 24,
  sex: "Male",
  baseActivityFactor: 1.2,
  runsPerWeek: 4,
  distancePerRun: 3,
  netRunningCost: 1,
  bodyweightSessionsPerWeek: 4,
  energyPerBodyweightSession: 75,
  dailyCalorieDeficit: 500,
  proteinTarget: 1.65,
  fatTarget: 0.75,
  energyPerKgBodyFat: 7700,
  realismFactor: 0.8,
  tdeeDropPerKgLost: 22.5,
  minimumIntakeFloor: 2000,
  waistLossPerKgFatLost: 1,
  startingWaist: 119,
};

const defaultGoals: Goals = { weight: 90, bodyFat: 15, muscle: 40, waist: 90 };

const FiitContext = createContext<FiitContextValue | null>(null);

export function FiitProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<StoredData>({
    measurements: seedMeasurements,
    inputs: defaultInputs,
    goals: defaultGoals,
    theme: "dark",
    achievedTargets: [],
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!stored || !active) return;
        const parsed = JSON.parse(stored) as Partial<StoredData>;
        setData({
          measurements: Array.isArray(parsed.measurements)
            ? parsed.measurements
            : seedMeasurements,
          inputs: { ...defaultInputs, ...(parsed.inputs ?? {}) },
          goals: { ...defaultGoals, ...(parsed.goals ?? {}) },
          theme: parsed.theme === "light" ? "light" : "dark",
          achievedTargets: Array.isArray(parsed.achievedTargets)
            ? parsed.achievedTargets
            : [],
        });
      })
      .catch((error: unknown) => {
        console.error("Não foi possível carregar os dados da FIIT.", error);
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
      console.error("Não foi possível guardar os dados da FIIT.", error);
    });
  }, [data, ready]);

  const value = useMemo<FiitContextValue>(
    () => ({
      ...data,
      ready,
      addMeasurement: async (measurement) => {
        const reached: MetricKey[] = [];
        const targetKeys: MetricKey[] = ["weight", "bodyFat", "muscle", "waist"];
        targetKeys.forEach((key) => {
          const value = measurement[key];
          if (value == null) return;
          const target = data.goals[key];
          const hasReached =
            key === "muscle" ? value >= target : value <= target;
          if (hasReached) reached.push(key);
        });
        setData((current) => ({
          ...current,
          measurements: [
            ...current.measurements.filter((item) => item.date !== measurement.date),
            { ...measurement, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` },
          ].sort((a, b) => b.date.localeCompare(a.date)),
        }));
        return reached;
      },
      updateMeasurement: (id, measurement) =>
        setData((current) => ({
          ...current,
          measurements: current.measurements
            .map((item) => (item.id === id ? { ...item, ...measurement } : item))
            .sort((a, b) => b.date.localeCompare(a.date)),
        })),
      deleteMeasurement: (id) =>
        setData((current) => ({
          ...current,
          measurements: current.measurements.filter((item) => item.id !== id),
        })),
      importData: (measurements, inputs, goals) =>
        setData((current) => ({
          ...current,
          measurements: measurements.sort((a, b) => b.date.localeCompare(a.date)),
          ...(inputs ? { inputs } : {}),
          ...(goals ? { goals } : {}),
        })),
      setTheme: (theme) => setData((current) => ({ ...current, theme })),
      updateInputs: (inputs) => setData((current) => ({ ...current, inputs })),
      updateGoals: (goals) => setData((current) => ({ ...current, goals })),
      markTargetAchieved: (key, target) =>
        setData((current) => {
          const signature = `${key}:${target}`;
          if (current.achievedTargets.includes(signature)) return current;
          return { ...current, achievedTargets: [...current.achievedTargets, signature] };
        }),
      exportMeasurements: () => data.measurements,
    }),
    [data, ready],
  );

  return <FiitContext.Provider value={value}>{children}</FiitContext.Provider>;
}

export function useFiit() {
  const context = useContext(FiitContext);
  if (!context) throw new Error("useFiit deve ser usado dentro de FiitProvider.");
  return context;
}
