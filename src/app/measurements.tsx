import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Measurement, useFiit } from "@/providers";
import { usePalette } from "@/theme";

function formatNumber(value: number | null, decimals = 1) {
  return value == null ? "—" : value.toFixed(decimals);
}

function derive(rows: Measurement[], index: number) {
  const row = rows[index];
  const previous = rows[index + 1];
  const weight = row.weight;
  const weightChange = weight != null && previous?.weight != null ? weight - previous.weight : null;
  const fatMass = weight != null && row.bodyFat != null ? weight * (row.bodyFat / 100) : null;
  const muscleKg = weight != null && row.muscle != null ? weight * (row.muscle / 100) : null;
  const first = rows.at(-1);
  const fatLoss =
    fatMass != null && first?.weight != null && first.bodyFat != null
      ? first.weight * (first.bodyFat / 100) - fatMass
      : null;
  const firstMuscle =
    first?.weight != null && first.muscle != null
      ? first.weight * (first.muscle / 100)
      : null;
  const muscleChange = muscleKg != null && firstMuscle != null ? muscleKg - firstMuscle : null;
  const waistLoss =
    row.waist != null && first?.waist != null ? first.waist - row.waist : null;
  const ratio = row.waist != null ? row.waist : null;
  const threeWeekRows = rows.slice(index, index + 3).filter((item) => item.weight != null);
  const threeWeekLoss =
    threeWeekRows.length === 3
      ? (threeWeekRows[2].weight! - threeWeekRows[0].weight!) / 3
      : null;
  let action = "—";
  if (weightChange != null) {
    if (weightChange > 0.8) action = "Acima de 0.8 kg/sem: adicionar 150-200 kcal";
    else if (weightChange < -0.8) action = "Mais rápido que 0.8 kg/sem: adicionar 150-200 kcal";
    else if (threeWeekLoss != null && threeWeekLoss > -0.25)
      action = "Abaixo de 0.25 kg/sem: cortar 150-200 kcal ou adicionar passos";
    else action = "No caminho certo";
  }
  return {
    fatMass,
    muscleKg,
    fatLoss,
    muscleChange,
    waistLoss,
    ratio,
    weightChange,
    threeWeekLoss,
    action,
  };
}

export default function MeasurementsPage() {
  const router = useRouter();
  const data = useFiit();
  const palette = usePalette(data.theme);
  const rows = useMemo(
    () => [...data.measurements].sort((a, b) => b.date.localeCompare(a.date)),
    [data.measurements],
  );

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader title="Medições" palette={palette} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28 }}>
        {rows.map((row, index) => {
          const stats = derive(rows, index);
          return (
            <View
              key={row.id}
              style={{
                backgroundColor: palette.surface,
                borderRadius: 18,
                borderWidth: 1,
                borderColor: palette.border,
                padding: 16,
                marginBottom: 14,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <Text style={{ color: palette.text, fontSize: 20, fontWeight: "900" }}>
                  {new Date(`${row.date}T12:00:00`).toLocaleDateString("pt-PT")}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  {index === 0 ? (
                    <Text style={{ color: palette.primary, fontWeight: "800" }}>Mais recente</Text>
                  ) : null}
                  <Pressable
                    onPress={() => router.push({ pathname: "/measurement", params: { id: row.id } })}
                    accessibilityLabel={`Editar medição de ${row.date}`}
                    hitSlop={8}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      backgroundColor: palette.background,
                      borderWidth: 1,
                      borderColor: palette.border,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons name="pencil" size={18} color={palette.primary} />
                  </Pressable>
                </View>
              </View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14 }}>
                {[
                  ["Peso", `${formatNumber(row.weight)} kg`],
                  ["Massa gorda", `${formatNumber(row.bodyFat)}%`],
                  ["Massa muscular", `${formatNumber(row.muscle)}%`],
                  ["Cintura", row.waist == null ? "—" : `${formatNumber(row.waist)} cm`],
                  ["Massa gorda kg", `${formatNumber(stats.fatMass)} kg`],
                  ["Massa muscular kg", `${formatNumber(stats.muscleKg)} kg`],
                  ["Perda gorda", `${formatNumber(stats.fatLoss)} kg`],
                  ["Mudança muscular", `${formatNumber(stats.muscleChange)} kg`],
                  ["Perda cintura", `${formatNumber(stats.waistLoss)} cm`],
                  ["Cintura / altura", stats.ratio == null ? "—" : (stats.ratio / data.inputs.height).toFixed(3)],
                  ["Mudança peso", `${formatNumber(stats.weightChange)} kg`],
                  ["Média 3 sem.", stats.threeWeekLoss == null ? "—" : `${formatNumber(stats.threeWeekLoss)} kg/sem`],
                ].map(([label, value]) => (
                  <View key={label} style={{ width: "45%" }}>
                    <Text style={{ color: palette.muted, fontSize: 12 }}>{label}</Text>
                    <Text style={{ color: palette.text, fontSize: 16, fontWeight: "700" }}>
                      {value}
                    </Text>
                  </View>
                ))}
              </View>
              <View
                style={{
                  borderTopWidth: 1,
                  borderTopColor: palette.border,
                  marginTop: 14,
                  paddingTop: 12,
                }}
              >
                <Text style={{ color: palette.muted, fontSize: 12 }}>AÇÃO</Text>
                <Text style={{ color: palette.primary, fontSize: 15, fontWeight: "700" }}>
                  {stats.action}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
