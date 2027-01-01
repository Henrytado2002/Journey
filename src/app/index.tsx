import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { MetricChart } from "@/components/MetricChart";
import { useFiit } from "@/providers";
import { usePalette } from "@/theme";

export default function Home() {
  const router = useRouter();
  const data = useFiit();
  const palette = usePalette(data.theme);
  const latest = [...data.measurements].sort((a, b) => b.date.localeCompare(a.date))[0];
  const today = new Date();
  const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const latestLabel =
    latest?.date === todayISO
      ? "hoje"
      : latest
        ? new Date(`${latest.date}T12:00:00`).toLocaleDateString("pt-PT")
        : "—";

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 20,
          paddingTop: 18,
          paddingBottom: 10,
        }}
      >
        <View>
          <Text style={{ color: palette.muted, fontSize: 13, fontWeight: "700" }}>
            FIIT
          </Text>
          <Text style={{ color: palette.text, fontSize: 28, fontWeight: "900" }}>
            O meu progresso
          </Text>
        </View>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Pressable
            onPress={() => router.push("/measurements")}
            accessibilityLabel="Ver medições"
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              backgroundColor: palette.surface,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1,
              borderColor: palette.border,
            }}
          >
            <Ionicons name="list" size={24} color={palette.text} />
          </Pressable>
          <Pressable
            onPress={() => router.push("/settings")}
            accessibilityLabel="Abrir definições"
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              backgroundColor: palette.surface,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1,
              borderColor: palette.border,
            }}
          >
            <Ionicons name="settings-outline" size={24} color={palette.text} />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 110 }}>
        <Text
          style={{
            color: palette.muted,
            fontSize: 14,
            marginHorizontal: 4,
            marginBottom: 14,
          }}
        >
          Última medição:{" "}
          {latest?.date === todayISO ? (
            <Text style={{ color: palette.primary, fontWeight: "800" }}>{latestLabel}</Text>
          ) : (
            latestLabel
          )}
        </Text>
        <MetricChart
          title="Peso"
          metric="weight"
          measurements={data.measurements}
          goal={data.goals.weight}
          unit="kg"
          palette={palette}
          descending
        />
        <MetricChart
          title="Massa Gorda"
          metric="bodyFat"
          measurements={data.measurements}
          goal={data.goals.bodyFat}
          unit="%"
          palette={palette}
          descending
        />
        <MetricChart
          title="Massa Muscular"
          metric="muscle"
          measurements={data.measurements}
          goal={data.goals.muscle}
          unit="%"
          palette={palette}
        />
        <MetricChart
          title="Circunferência Abdominal"
          metric="waist"
          measurements={data.measurements}
          goal={data.goals.waist}
          unit="cm"
          palette={palette}
          descending
          ratio={latest?.waist != null ? latest.waist / data.inputs.height : undefined}
        />
      </ScrollView>

      <Pressable
        onPress={() => router.push("/measurement")}
        accessibilityLabel="Adicionar medição"
        style={{
          position: "absolute",
          right: 18,
          bottom: 22,
          width: 60,
          height: 60,
          borderRadius: 18,
          backgroundColor: palette.primary,
          alignItems: "center",
          justifyContent: "center",
          elevation: 8,
          shadowColor: "#000",
          shadowOpacity: 0.25,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
        }}
      >
        <Ionicons name="add" size={34} color={palette.background} />
      </Pressable>
    </View>
  );
}
