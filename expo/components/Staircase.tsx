import { View } from "react-native";

import { useI18n } from "@/lib/i18n";
import { useThemeColors } from "@/lib/theme";

/** The plan as a staircase: one step per day, stepping down to zero, with today's step lit. */
export function Staircase({ days, todayIndex, height = 72 }: { days: { dayIndex: number; target: number }[]; todayIndex: number; height?: number }) {
  const c = useThemeColors();
  const { t } = useI18n();
  const top = Math.max(1, ...days.map((d) => d.target));
  return (
    <View
      accessible
      accessibilityLabel={t("staircase.label", { day: Math.min(todayIndex + 1, days.length), total: days.length })}
      style={{ height, flexDirection: "row", alignItems: "flex-end", gap: days.length > 60 ? 0 : 1 }}
    >
      {days.map((d) => (
        <View
          key={d.dayIndex}
          style={{
            flex: 1,
            height: Math.max(2, (d.target / top) * height),
            borderTopLeftRadius: 2,
            borderTopRightRadius: 2,
            backgroundColor: d.dayIndex === todayIndex ? c.primary : c.muted,
            opacity: d.dayIndex < todayIndex ? 0.55 : 1,
          }}
        />
      ))}
    </View>
  );
}
