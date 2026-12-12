import { FlatList, View } from "react-native";

import { LoadFailed, Skeleton } from "@/components/ScreenState";
import { Staircase } from "@/components/Staircase";
import { Text } from "@/components/ui/Text";
import { dayText, gapText, paceOf, productOf } from "@/lib/clock";
import { useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { usePlan } from "@/lib/plan-store";
import { useTabScreenPadding } from "@/lib/screen";

export default function PlanScreen() {
  const { state, failed, refresh } = usePlan();
  const pad = useTabScreenPadding();
  const todayIndex = state?.today?.dayIndex ?? 0;
  const plan = state?.plan;
  const pace = paceOf(plan?.pace);
  const { t } = useI18n();

  return (
    <FlatList
      className="flex-1 bg-background"
      contentContainerStyle={[readable, pad]}
      data={state?.days ?? []}
      keyExtractor={(d) => String(d.dayIndex)}
      ListHeaderComponent={
        <View className="gap-item px-margin pb-inset pt-inset">
          <Text className="text-[34px] font-bold leading-[40px] text-foreground">{t("plan.title")}</Text>
          {state && plan ? (
            <>
              <Staircase days={state.days} todayIndex={todayIndex} height={96} />
              <Text className="text-[15px] text-muted-foreground">
                {t("plan.summary", { amount: t(`amount.perDay.${productOf(plan.productType)}`, { count: plan.startUnitsPerDay }), count: state.days.length })}
                {pace ? ` ${t("plan.pace", { pace: t(`pace.${pace}`) })}` : ""}
              </Text>
            </>
          ) : null}
        </View>
      }
      ListEmptyComponent={failed ? <LoadFailed message={t("error.loadPlan")} onRetry={() => void refresh()} /> : <Skeleton rows={5} />}
      renderItem={({ item }) => {
        const isToday = item.dayIndex === todayIndex;
        const past = item.dayIndex < todayIndex;
        return (
          <View className={`mx-margin min-h-[56px] flex-row items-center gap-item border-b-hairline border-border py-stack ${past ? "opacity-50" : ""}`}>
            <View className={`h-[32px] min-w-[32px] items-center justify-center rounded-full px-stack ${isToday ? "bg-primary" : "bg-muted"}`}>
              <Text className={`text-[13px] font-semibold ${isToday ? "text-primary-foreground" : "text-foreground"}`}>{item.dayIndex + 1}</Text>
            </View>
            <View className="flex-1">
              <Text className={`text-[17px] ${isToday ? "font-semibold" : ""}`}>{isToday ? t("plan.today") : dayText(item.date)}</Text>
              <Text className="text-[13px] text-muted-foreground">
                {item.intervalMinutes ? t("plan.waitBetween", { gap: gapText(item.intervalMinutes) }) : t("plan.firstFree")}
              </Text>
            </View>
            <Text className="text-[17px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {item.target}
            </Text>
          </View>
        );
      }}
    />
  );
}
