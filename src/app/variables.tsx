import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Goals, PlanInputs, useFiit } from "@/providers";
import { usePalette } from "@/theme";

export default function VariablesPage() {
  const router = useRouter();
  const data = useFiit();
  const palette = usePalette(data.theme);
  const [inputs, setInputs] = useState<PlanInputs>(data.inputs);
  const [goals, setGoals] = useState<Goals>(data.goals);

  const inputFields: Array<[keyof PlanInputs, string, string]> = [
    ["height", "Altura", "cm"],
    ["age", "Idade", "anos"],
    ["baseActivityFactor", "Fator base de atividade", "x BMR"],
    ["runsPerWeek", "Corridas por semana", "/semana"],
    ["distancePerRun", "Distância por corrida", "km"],
    ["netRunningCost", "Custo líquido da corrida", "kcal/kg/km"],
    ["bodyweightSessionsPerWeek", "Sessões de peso corporal por semana", "/semana"],
    ["energyPerBodyweightSession", "Energia por sessão", "kcal"],
    ["dailyCalorieDeficit", "Défice calórico diário", "kcal/dia"],
    ["proteinTarget", "Objetivo de proteína", "g/kg"],
    ["fatTarget", "Objetivo de gordura", "g/kg"],
    ["energyPerKgBodyFat", "Energia por kg de gordura", "kcal/kg"],
    ["realismFactor", "Fator de realismo", "ratio"],
    ["tdeeDropPerKgLost", "Queda TDEE por kg perdido", "kcal/kg"],
    ["minimumIntakeFloor", "Limite mínimo de ingestão", "kcal/dia"],
    ["waistLossPerKgFatLost", "Perda de cintura por kg gordo", "cm/kg"],
    ["startingWaist", "Cintura inicial", "cm"],
  ];

  const goalFields: Array<[keyof Goals, string, string]> = [
    ["weight", "Objetivo de peso", "kg"],
    ["bodyFat", "Objetivo de massa gorda", "%"],
    ["muscle", "Objetivo de massa muscular", "%"],
    ["waist", "Objetivo de cintura", "cm"],
  ];

  const save = () => {
    data.updateInputs(inputs);
    data.updateGoals(goals);
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader title="Variáveis" palette={palette} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 40 }}>
        <Text style={{ color: palette.primary, fontSize: 20, fontWeight: "900", marginBottom: 12 }}>
          Objetivos
        </Text>
        {goalFields.map(([key, label, unit]) => (
          <View key={key} style={{ marginBottom: 14 }}>
            <Text style={{ color: palette.muted, marginBottom: 6 }}>{label}</Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: palette.surface,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: palette.border,
                paddingHorizontal: 14,
              }}
            >
              <TextInput
                value={String(goals[key])}
                onChangeText={(text) =>
                  setGoals((current) => ({ ...current, [key]: Number(text.replace(",", ".")) || 0 }))
                }
                keyboardType="decimal-pad"
                style={{ flex: 1, color: palette.text, paddingVertical: 12, fontSize: 16 }}
              />
              <Text style={{ color: palette.muted }}>{unit}</Text>
            </View>
          </View>
        ))}

        <Text style={{ color: palette.primary, fontSize: 20, fontWeight: "900", marginBottom: 12, marginTop: 8 }}>
          Inputs do plano
        </Text>
        <View style={{ marginBottom: 14 }}>
          <Text style={{ color: palette.muted, marginBottom: 6 }}>Sexo</Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {(["Male", "Female"] as const).map((sex) => (
              <Pressable
                key={sex}
                onPress={() => setInputs((current) => ({ ...current, sex }))}
                style={{
                  flex: 1,
                  alignItems: "center",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: inputs.sex === sex ? palette.primary : palette.border,
                  backgroundColor: inputs.sex === sex ? palette.primary : palette.surface,
                  paddingVertical: 12,
                }}
              >
                <Text
                  style={{
                    color: inputs.sex === sex ? palette.background : palette.text,
                    fontWeight: "800",
                  }}
                >
                  {sex === "Male" ? "Masculino" : "Feminino"}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        {inputFields.map(([key, label, unit]) => (
          <View key={key} style={{ marginBottom: 14 }}>
            <Text style={{ color: palette.muted, marginBottom: 6 }}>{label}</Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: palette.surface,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: palette.border,
                paddingHorizontal: 14,
              }}
            >
              <TextInput
                value={String(inputs[key])}
                onChangeText={(text) =>
                  setInputs((current) => ({
                    ...current,
                    [key]: Number(text.replace(",", ".")) || 0,
                  }))
                }
                keyboardType="decimal-pad"
                style={{ flex: 1, color: palette.text, paddingVertical: 12, fontSize: 16 }}
              />
              <Text style={{ color: palette.muted }}>{unit}</Text>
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
            <Text style={{ color: palette.text, fontWeight: "800" }}>Cancelar</Text>
          </Pressable>
          <Pressable
            onPress={save}
            style={{
              flex: 1,
              borderRadius: 14,
              backgroundColor: palette.primary,
              paddingVertical: 16,
              alignItems: "center",
            }}
          >
            <Text style={{ color: palette.background, fontWeight: "900" }}>Guardar</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
