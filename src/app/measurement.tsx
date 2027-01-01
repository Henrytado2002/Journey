import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { ScreenHeader } from "@/components/ScreenHeader";
import { MetricKey, useFiit } from "@/providers";
import { usePalette } from "@/theme";

const metricConfig: Record<
  MetricKey,
  { label: string; unit: string; goalLabel: string; placeholder: string }
> = {
  weight: { label: "Peso", unit: "kg", goalLabel: "kg", placeholder: "109" },
  bodyFat: { label: "Massa gorda", unit: "%", goalLabel: "%", placeholder: "23.5" },
  muscle: { label: "Massa muscular", unit: "%", goalLabel: "%", placeholder: "38" },
  waist: { label: "Circunferência abdominal", unit: "cm", goalLabel: "cm", placeholder: "119" },
};

function toInput(value: number | null | undefined) {
  return value == null ? "" : String(value);
}

function todayISO() {
  const date = new Date();
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

export default function MeasurementPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const data = useFiit();
  const palette = usePalette(data.theme);
  const editingMeasurement = useMemo(
    () => data.measurements.find((item) => item.id === id),
    [data.measurements, id],
  );
  const latest = useMemo(
    () => [...data.measurements].sort((a, b) => b.date.localeCompare(a.date))[0],
    [data.measurements],
  );
  const [date, setDate] = useState(todayISO());
  const [weight, setWeight] = useState(toInput(latest?.weight));
  const [bodyFat, setBodyFat] = useState(toInput(latest?.bodyFat));
  const [muscle, setMuscle] = useState(toInput(latest?.muscle));
  const [waist, setWaist] = useState(toInput(latest?.waist));
  const [reached, setReached] = useState<MetricKey[]>([]);
  const [newGoal, setNewGoal] = useState("");
  const [saving, setSaving] = useState(false);
  const confetti = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!editingMeasurement) return;
    setDate(editingMeasurement.date);
    setWeight(toInput(editingMeasurement.weight));
    setBodyFat(toInput(editingMeasurement.bodyFat));
    setMuscle(toInput(editingMeasurement.muscle));
    setWaist(toInput(editingMeasurement.waist));
  }, [editingMeasurement]);

  useEffect(() => {
    if (reached.length === 0) return;
    confetti.setValue(0);
    Animated.timing(confetti, {
      toValue: 1,
      duration: 1400,
      useNativeDriver: true,
    }).start();
  }, [confetti, reached]);

  const parseOptional = (value: string) => {
    if (value.trim() === "") return null;
    const parsed = Number(value.replace(",", "."));
    return Number.isFinite(parsed) ? parsed : null;
  };

  const save = async () => {
    if (saving) return;
    const parsedDate = new Date(`${date}T12:00:00`);
    if (!date.match(/^\d{4}-\d{2}-\d{2}$/) || Number.isNaN(parsedDate.getTime())) {
      return;
    }
    setSaving(true);
    const measurement = {
      date,
      weight: parseOptional(weight),
      bodyFat: parseOptional(bodyFat),
      muscle: parseOptional(muscle),
      waist: parseOptional(waist),
    };
    if (editingMeasurement) {
      data.updateMeasurement(editingMeasurement.id, measurement);
      setSaving(false);
      router.replace("/");
      return;
    }
    const reachedMetrics = await data.addMeasurement(measurement);
    const unseen = reachedMetrics.filter(
      (key) => !data.achievedTargets.includes(`${key}:${data.goals[key]}`),
    );
    setReached(unseen);
    setSaving(false);
    if (unseen.length === 0) router.replace("/");
  };

  const closeCelebration = (applyNewGoal: boolean) => {
    const key = reached[0];
    if (!key) return;
    if (applyNewGoal) {
      const parsed = Number(newGoal.replace(",", "."));
      if (Number.isFinite(parsed) && parsed > 0) {
        data.updateGoals({ ...data.goals, [key]: parsed });
      }
    }
    data.markTargetAchieved(key, data.goals[key]);
    setReached([]);
    setNewGoal("");
    router.replace("/");
  };

  const firstReached = reached[0];
  const startDate = data.measurements
    .map((item) => item.date)
    .sort()[0];
  const elapsedMonths = firstReached
    ? Math.max(
        1,
        Math.round(
          (new Date(`${date}T12:00:00`).getTime() -
            new Date(`${startDate}T12:00:00`).getTime()) /
            (1000 * 60 * 60 * 24 * 30.44),
        ),
      )
    : 0;

  const deleteMeasurement = () => {
    if (!editingMeasurement) return;
    data.deleteMeasurement(editingMeasurement.id);
    router.replace("/");
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader title={editingMeasurement ? "Editar medição" : "Nova medição"} palette={palette} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}>
        {[
          { label: "Data", value: date, setter: setDate, unit: "", keyboard: "default" as const },
          { label: "Peso", value: weight, setter: setWeight, unit: "kg", keyboard: "decimal-pad" as const },
          { label: "Massa gorda", value: bodyFat, setter: setBodyFat, unit: "%", keyboard: "decimal-pad" as const },
          { label: "Massa muscular", value: muscle, setter: setMuscle, unit: "%", keyboard: "decimal-pad" as const },
          { label: "Circunferência abdominal", value: waist, setter: setWaist, unit: "cm", keyboard: "decimal-pad" as const },
        ].map((field) => (
          <View key={field.label} style={{ marginBottom: 18 }}>
            <Text style={{ color: palette.muted, fontSize: 14, marginBottom: 8 }}>
              {field.label}
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: palette.surface,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: palette.border,
                paddingHorizontal: 14,
              }}
            >
              <TextInput
                value={field.value}
                onChangeText={field.setter}
                keyboardType={field.keyboard}
                placeholderTextColor={palette.muted}
                style={{ flex: 1, color: palette.text, fontSize: 18, paddingVertical: 14 }}
              />
              {field.unit ? (
                <Text style={{ color: palette.muted, fontSize: 16 }}>{field.unit}</Text>
              ) : null}
            </View>
          </View>
        ))}

        <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
          <Pressable
            onPress={() => router.back()}
            style={{
              flex: 1,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: palette.border,
              paddingVertical: 16,
              alignItems: "center",
            }}
          >
            <Text style={{ color: palette.text, fontSize: 17, fontWeight: "800" }}>Cancelar</Text>
          </Pressable>
          <Pressable
            onPress={save}
            disabled={saving}
            style={{
              flex: 1,
              borderRadius: 14,
              backgroundColor: palette.primary,
              paddingVertical: 16,
              alignItems: "center",
              opacity: saving ? 0.6 : 1,
            }}
          >
            <Text style={{ color: palette.background, fontSize: 17, fontWeight: "900" }}>
              Feito
            </Text>
          </Pressable>
        </View>
        {editingMeasurement ? (
          <Pressable
            onPress={deleteMeasurement}
            style={{
              borderRadius: 14,
              borderWidth: 1,
              borderColor: palette.danger,
              paddingVertical: 16,
              alignItems: "center",
              marginTop: 12,
            }}
          >
            <Text style={{ color: palette.danger, fontSize: 17, fontWeight: "900" }}>
              Apagar medição
            </Text>
          </Pressable>
        ) : null}
      </ScrollView>

      <Modal visible={firstReached != null} transparent animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.72)",
            alignItems: "center",
            justifyContent: "center",
            padding: 22,
          }}
        >
          {Array.from({ length: 18 }).map((_, index) => (
            <Animated.View
              key={index}
              style={{
                position: "absolute",
                left: `${8 + (index % 6) * 16}%`,
                top: `${18 + Math.floor(index / 6) * 18}%`,
                width: 10,
                height: 18,
                backgroundColor: index % 2 ? palette.primary : palette.text,
                opacity: confetti.interpolate({
                  inputRange: [0, 0.3, 1],
                  outputRange: [0, 1, 0],
                }),
                transform: [
                  {
                    translateY: confetti.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-80, 180 + index * 8],
                    }),
                  },
                  {
                    rotate: confetti.interpolate({
                      inputRange: [0, 1],
                      outputRange: ["0deg", `${index * 37}deg`],
                    }),
                  },
                ],
              }}
            />
          ))}
          <View
            style={{
              width: "100%",
              backgroundColor: palette.surface,
              borderRadius: 22,
              borderWidth: 2,
              borderColor: palette.primary,
              padding: 22,
            }}
          >
            <Ionicons
              name="trophy"
              size={52}
              color={palette.primary}
              style={{ alignSelf: "center", marginBottom: 12 }}
            />
            <Text
              style={{
                color: palette.text,
                fontSize: 24,
                fontWeight: "900",
                textAlign: "center",
                marginBottom: 10,
              }}
            >
              Parabéns!
            </Text>
            {firstReached ? (
              <Text
                style={{
                  color: palette.text,
                  fontSize: 17,
                  lineHeight: 24,
                  textAlign: "center",
                  marginBottom: 18,
                }}
              >
                Chegou ao seu objetivo de {data.goals[firstReached]}
                {metricConfig[firstReached].goalLabel}! Levou {elapsedMonths}{" "}
                {elapsedMonths === 1 ? "mês" : "meses"} a chegar a este objetivo. Vamos definir o próximo?
              </Text>
            ) : null}
            <TextInput
              value={newGoal}
              onChangeText={setNewGoal}
              keyboardType="decimal-pad"
              placeholder={`Novo objetivo (${metricConfig[firstReached ?? "weight"].goalLabel})`}
              placeholderTextColor={palette.muted}
              style={{
                backgroundColor: palette.background,
                color: palette.text,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: palette.border,
                paddingHorizontal: 14,
                paddingVertical: 12,
                marginBottom: 14,
              }}
            />
            <Pressable
              onPress={() => closeCelebration(true)}
              style={{
                backgroundColor: palette.primary,
                borderRadius: 12,
                paddingVertical: 14,
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <Text style={{ color: palette.background, fontWeight: "900" }}>Definir novo objetivo</Text>
            </Pressable>
            <Pressable
              onPress={() => closeCelebration(false)}
              style={{ paddingVertical: 10, alignItems: "center" }}
            >
              <Text style={{ color: palette.muted, fontWeight: "700" }}>Manter objetivo atual</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
