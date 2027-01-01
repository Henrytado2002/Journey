import React from "react";
import { Text, useWindowDimensions, View } from "react-native";
import Svg, { Line, Polyline, Text as SvgText } from "react-native-svg";
import { Measurement, MetricKey } from "@/providers";

interface Props {
  title: string;
  metric: MetricKey;
  measurements: Measurement[];
  goal: number;
  unit: string;
  palette: {
    surface: string;
    primary: string;
    text: string;
    muted: string;
    border: string;
  };
  descending?: boolean;
  ratio?: number;
}

function formatDate(date: string) {
  const parsed = new Date(`${date}T12:00:00`);
  return parsed.toLocaleDateString("pt-PT", { day: "2-digit", month: "2-digit", year: "2-digit" });
}

export function MetricChart({
  title,
  metric,
  measurements,
  goal,
  unit,
  palette,
  descending = false,
  ratio,
}: Props) {
  const rows = [...measurements].sort((a, b) => a.date.localeCompare(b.date));
  const withValues = rows.filter((row) => row[metric] != null);
  const values = withValues.map((row) => row[metric] as number);
  const current = values.at(-1);
  const startDate = rows[0]?.date;
  const endDate = rows.at(-1)?.date;
  const { width: screenWidth } = useWindowDimensions();
  const cardInnerWidth = Math.max(220, screenWidth - 64);
  const chartWidth = Math.max(160, cardInnerWidth * 0.62);
  const chartHeight = 155;
  const left = 18;
  const right = 8;
  const top = 12;
  const bottom = 28;
  const drawableWidth = chartWidth - left - right;
  const drawableHeight = chartHeight - top - bottom;
  const startTime = startDate ? new Date(`${startDate}T12:00:00`).getTime() : 0;
  const endTime = endDate ? new Date(`${endDate}T12:00:00`).getTime() : startTime;
  const timeSpan = Math.max(1, endTime - startTime);
  const allValues = [...values, goal];
  const min = Math.min(...allValues);
  const max = Math.max(...allValues);
  const padding = Math.max((max - min) * 0.12, 1);
  const yMin = min - padding;
  const yMax = max + padding;
  const xFor = (date: string) =>
    left +
    ((new Date(`${date}T12:00:00`).getTime() - startTime) / timeSpan) * drawableWidth;
  const yFor = (value: number) =>
    top + ((yMax - value) / (yMax - yMin)) * drawableHeight;
  const goalY = yFor(goal);
  const segments: string[] = [];
  let segment: string[] = [];
  rows.forEach((row) => {
    const value = row[metric];
    if (value == null) {
      if (segment.length > 0) segments.push(segment.join(" "));
      segment = [];
      return;
    }
    segment.push(`${xFor(row.date)},${yFor(value)}`);
  });
  if (segment.length > 0) segments.push(segment.join(" "));

  const displayedValue =
    current == null
      ? "—"
      : metric === "bodyFat" || metric === "muscle"
        ? current.toFixed(1)
        : current.toFixed(1);

  return (
    <View
      style={{
        backgroundColor: palette.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: palette.border,
        marginBottom: 18,
        padding: 16,
      }}
    >
      <Text style={{ color: palette.text, fontSize: 22, fontWeight: "800", marginBottom: 10 }}>
        {title}
      </Text>
      <View style={{ flexDirection: "row" }}>
        <Svg width={chartWidth} height={chartHeight}>
          <Line
            x1={left}
            y1={top}
            x2={left}
            y2={chartHeight - bottom}
            stroke={palette.muted}
            strokeWidth="2"
          />
          <Line
            x1={left}
            y1={goalY}
            x2={chartWidth - right}
            y2={goalY}
            stroke={palette.primary}
            strokeWidth="2"
            strokeDasharray="8,6"
          />
          {segments.map((points, index) => (
            <Polyline
              key={index}
              points={points}
              fill="none"
              stroke={palette.primary}
              strokeWidth="4"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
          {withValues.map((row) => (
            <React.Fragment key={row.id}>
              <Line
                x1={xFor(row.date)}
                y1={yFor(row[metric] as number) - 4}
                x2={xFor(row.date)}
                y2={yFor(row[metric] as number) + 4}
                stroke={palette.text}
                strokeWidth="2"
              />
            </React.Fragment>
          ))}
          {startDate ? (
            <SvgText x={left} y={chartHeight - 6} fill={palette.muted} fontSize="11">
              {formatDate(startDate)}
            </SvgText>
          ) : null}
          {endDate ? (
            <SvgText
              x={chartWidth - right}
              y={chartHeight - 6}
              fill={palette.muted}
              fontSize="11"
              textAnchor="end"
            >
              {formatDate(endDate)}
            </SvgText>
          ) : null}
        </Svg>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            paddingLeft: 8,
            alignItems: "flex-start",
          }}
        >
          <Text
            numberOfLines={1}
            allowFontScaling={false}
            style={{ color: palette.text, fontSize: 30, fontWeight: "900" }}
          >
            {displayedValue}
          </Text>
          <Text style={{ color: palette.muted, fontSize: 14, marginBottom: 12, alignSelf: "flex-start" }}>
            {unit}
          </Text>
          <View style={{ alignItems: "flex-start" }}>
            <Text style={{ color: palette.muted, fontSize: 13, fontWeight: "700" }}>Meta:</Text>
            <Text style={{ color: palette.primary, fontSize: 18, fontWeight: "700" }}>{goal}</Text>
          </View>
        </View>
      </View>
      {ratio != null ? (
        <Text style={{ color: palette.muted, fontSize: 13, marginTop: 4 }}>
          Ratio cintura / altura: {ratio.toFixed(3)}
        </Text>
      ) : null}
    </View>
  );
}
