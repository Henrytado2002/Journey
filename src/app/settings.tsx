import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, Pressable, Text, View } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as DocumentPicker from "expo-document-picker";
import * as XLSX from "xlsx";
import { ScreenHeader } from "@/components/ScreenHeader";
import { useFiit } from "@/providers";
import { usePalette } from "@/theme";

export default function SettingsPage() {
  const router = useRouter();
  const data = useFiit();
  const palette = usePalette(data.theme);

  const importExcel = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets[0]?.uri) return;
      const base64 = await FileSystem.readAsStringAsync(result.assets[0].uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const workbook = XLSX.read(base64, { type: "base64" });
      const measurementSheet = workbook.Sheets["Medições"];
      if (!measurementSheet) {
        Alert.alert("Importação", "O ficheiro não contém a folha \"Medições\".");
        return;
      }
      const rows = XLSX.utils.sheet_to_json<
        Record<string, string | number | null>
      >(measurementSheet);
      const measurements = rows
        .map((row, index) => ({
          id: `imported-${index}-${String(row.Data ?? "")}`,
          date: String(row.Data ?? ""),
          weight: row["Peso (kg)"] == null || row["Peso (kg)"] === "" ? null : Number(row["Peso (kg)"]),
          bodyFat:
            row["Massa gorda (%)"] == null || row["Massa gorda (%)"] === ""
              ? null
              : Number(row["Massa gorda (%)"]),
          muscle:
            row["Massa muscular (%)"] == null || row["Massa muscular (%)"] === ""
              ? null
              : Number(row["Massa muscular (%)"]),
          waist:
            row["Cintura (cm)"] == null || row["Cintura (cm)"] === ""
              ? null
              : Number(row["Cintura (cm)"]),
        }))
        .filter((row) => /^\d{4}-\d{2}-\d{2}$/.test(row.date));
      if (measurements.length === 0) {
        Alert.alert("Importação", "Não foram encontradas medições válidas no ficheiro.");
        return;
      }
      const variableSheet = workbook.Sheets["Variáveis"];
      let inputs;
      let goals;
      if (variableSheet) {
        const rows = XLSX.utils.sheet_to_json<Record<string, string | number>>(variableSheet);
        const variableRow = rows[0];
        if (variableRow) {
          inputs = {
            height: Number(variableRow.height),
            age: Number(variableRow.age),
            sex: (variableRow.sex === "Female" ? "Female" : "Male") as "Male" | "Female",
            baseActivityFactor: Number(variableRow.baseActivityFactor),
            runsPerWeek: Number(variableRow.runsPerWeek),
            distancePerRun: Number(variableRow.distancePerRun),
            netRunningCost: Number(variableRow.netRunningCost),
            bodyweightSessionsPerWeek: Number(variableRow.bodyweightSessionsPerWeek),
            energyPerBodyweightSession: Number(variableRow.energyPerBodyweightSession),
            dailyCalorieDeficit: Number(variableRow.dailyCalorieDeficit),
            proteinTarget: Number(variableRow.proteinTarget),
            fatTarget: Number(variableRow.fatTarget),
            energyPerKgBodyFat: Number(variableRow.energyPerKgBodyFat),
            realismFactor: Number(variableRow.realismFactor),
            tdeeDropPerKgLost: Number(variableRow.tdeeDropPerKgLost),
            minimumIntakeFloor: Number(variableRow.minimumIntakeFloor),
            waistLossPerKgFatLost: Number(variableRow.waistLossPerKgFatLost),
            startingWaist: Number(variableRow.startingWaist),
          };
          goals = {
            weight: Number(variableRow["Objetivo peso"]),
            bodyFat: Number(variableRow.bodyFat),
            muscle: Number(variableRow.muscle),
            waist: Number(variableRow.waist),
          };
        }
      }
      data.importData(measurements, inputs, goals);
      Alert.alert("Importação concluída", `${measurements.length} medições foram importadas.`);
    } catch (error) {
      console.error("Não foi possível importar os dados.", error);
      Alert.alert("Erro", "Não foi possível importar o ficheiro Excel.");
    }
  };

  const exportExcel = async () => {
    try {
      const rows = data.measurements.map((item) => ({
        Data: item.date,
        "Peso (kg)": item.weight,
        "Massa gorda (%)": item.bodyFat,
        "Massa muscular (%)": item.muscle,
        "Cintura (cm)": item.waist,
        "Cintura / altura": item.waist == null ? null : item.waist / data.inputs.height,
      }));
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), "Medições");
      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet([
          { ...data.inputs, ...data.goals, "Objetivo peso": data.goals.weight },
        ]),
        "Variáveis",
      );
      const base64 = XLSX.write(workbook, { type: "base64", bookType: "xlsx" });
      const file = `${FileSystem.cacheDirectory}fiit-medicões.xlsx`;
      await FileSystem.writeAsStringAsync(file, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert("Exportação", "Partilha de ficheiros não disponível neste dispositivo.");
        return;
      }
      await Sharing.shareAsync(file, {
        mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        dialogTitle: "Exportar dados da FIIT",
      });
    } catch (error) {
      console.error("Não foi possível exportar os dados.", error);
      Alert.alert("Erro", "Não foi possível exportar os dados.");
    }
  };

  const options = [
    {
      icon: "contrast-outline",
      title: "Tema",
      subtitle: data.theme === "dark" ? "Escuro" : "Claro",
      onPress: () => data.setTheme(data.theme === "dark" ? "light" : "dark"),
    },
    {
      icon: "options-outline",
      title: "Variáveis",
      subtitle: "Objetivos e parâmetros dos cálculos",
      onPress: () => router.push("/variables"),
    },
    {
      icon: "download-outline",
      title: "Exportar dados",
      subtitle: "Excel (.xlsx)",
      onPress: exportExcel,
    },
    {
      icon: "cloud-upload-outline",
      title: "Importar dados",
      subtitle: "Excel (.xlsx)",
      onPress: importExcel,
    },
  ] as const;

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader title="Definições" palette={palette} />
      <View style={{ paddingHorizontal: 16 }}>
        {options.map((option) => (
          <Pressable
            key={option.title}
            onPress={option.onPress}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: palette.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: palette.border,
              padding: 16,
              marginBottom: 14,
            }}
          >
            <Ionicons name={option.icon} size={26} color={palette.primary} />
            <View style={{ flex: 1, marginHorizontal: 14 }}>
              <Text style={{ color: palette.text, fontSize: 18, fontWeight: "800" }}>
                {option.title}
              </Text>
              <Text style={{ color: palette.muted, fontSize: 13 }}>{option.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={palette.muted} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
