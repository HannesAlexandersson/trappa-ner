import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { Countdown, Meter } from "@/components/native";
import { NotificationPrimer } from "@/components/os/NotificationPrimer";
import { LoadFailed, Skeleton } from "@/components/ScreenState";
import { Staircase } from "@/components/Staircase";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { dayText, gapText, productOf, timeOfDay } from "@/lib/clock";
import { success, tick } from "@/lib/haptics";
import { useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { usePlan } from "@/lib/plan-store";
import { useTabScreenPadding } from "@/lib/screen";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function TodayScreen() {
  const { state, failed, refresh, log, undo } = usePlan();
  const pad = useTabScreenPadding();
  const c = useThemeColors();
  const toast = useToast();
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  // Re-renders the moment the wait ends.
  const [, setEnded] = useState(0);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const today = state?.today;
  const plan = state?.plan;
  const product = productOf(plan?.productType);
  const next = today?.nextAllowedAt ? new Date(today.nextAllowedAt) : null;
  const waiting = today?.status === "open" && next !== null && next.getTime() > Date.now();
  const finished = !today || today.status === "finished";

  const onLog = async () => {
    if (busy) return;
    tick();
    setBusy(true);
    try {
      const result = await log();
      success();
      toast.show({
        message: result.early ? t("today.loggedEarly") : t(`today.logged.${product}`),
        action: {
          label: t("common.undo"),
          onPress: () => {
            undo(result.id).catch(() => toast.show({ message: t("today.undoFailed") }));
          },
        },
      });
    } catch {
      toast.show({ message: t("today.logFailed") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={[readable, pad]}>
      <View className="flex-row items-center justify-between px-margin pt-inset">
        <Text className="flex-1 text-[15px] text-muted-foreground">
          {today && plan ? t("today.dayOf", { day: Math.min(today.dayIndex + 1, today.totalDays), total: today.totalDays }) : "Trappa ner"}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("nav.settings")}
          onPress={() => router.push("/settings")}
          className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control active:bg-secondary"
        >
          <SymbolView {...symbolProps("gearshape")} size={22} tintColor={c.foreground} />
        </Pressable>
      </View>

      {!state ? (
        failed ? (
          <LoadFailed message={t("error.loadPlan")} onRetry={() => void refresh()} />
        ) : (
          <Skeleton rows={3} />
        )
      ) : finished ? (
        <View className="gap-item px-margin pt-pause">
          <Text className="text-[34px] font-bold leading-[40px] text-foreground">{t("today.finishedTitle")}</Text>
          <Text className="text-[17px] leading-[22px] text-muted-foreground">
            {plan ? t("today.finishedBody", { date: dayText(plan.endDate) }) : t("today.nothingScheduled")}
          </Text>
          <Button className="mt-group" onPress={() => router.push("/onboarding")}>
            {t("today.startNew")}
          </Button>
        </View>
      ) : (
        <View className="px-margin">
          <View className="items-center pb-group pt-pause">
            {waiting && next ? (
              <>
                <Text className="text-[17px] text-muted-foreground">{t(`today.nextIn.${product}`)}</Text>
                <Countdown to={next} size={76} weight="bold" design="rounded" color={c.primary} onEnd={() => setEnded((n) => n + 1)} />
                <Text className="text-[15px] text-muted-foreground">{t("today.allowedAt", { time: timeOfDay(next) })}</Text>
              </>
            ) : today.status === "doneToday" ? (
              <>
                <Text className="text-center text-[34px] font-bold leading-[40px] text-foreground">{t("today.doneTitle")}</Text>
                <Text className="mt-stack text-center text-[17px] leading-[22px] text-muted-foreground">
                  {next ? t(`today.nextTomorrow.${product}`, { time: timeOfDay(next) }) : t("today.tomorrowFree")}
                </Text>
              </>
            ) : (
              <>
                <Text className="text-center text-[34px] font-bold leading-[40px] text-primary">{t(`today.canTake.${product}`)}</Text>
                <Text className="mt-stack text-center text-[15px] text-muted-foreground">
                  {today.intervalMinutes ? t("today.nextWait", { gap: gapText(today.intervalMinutes) }) : ""}
                </Text>
              </>
            )}
          </View>

          <Button variant={waiting || today.status === "doneToday" ? "tinted" : "default"} disabled={busy} onPress={onLog} className="min-h-[52px]">
            {busy ? t("today.logging") : waiting || today.status === "doneToday" ? t(`today.takeEarly.${product}`) : t(`today.log.${product}`)}
          </Button>
          {waiting ? (
            <Text className="mt-stack text-center text-[13px] text-muted-foreground">{t("today.earlyHint")}</Text>
          ) : null}

          <View className="mt-group gap-item rounded-card bg-card p-inset">
            <Meter
              label={t("today.meterLabel")}
              value={today.taken}
              max={Math.max(today.target, today.taken, 1)}
              valueText={t(`today.meterValue.${product}`, { taken: today.taken, count: today.target })}
              kind="capacity"
              color={c.primary}
            />
            <View className="flex-row justify-between">
              <Text className="flex-1 text-[15px] text-muted-foreground">
                {today.intervalMinutes ? t("today.between", { gap: gapText(today.intervalMinutes) }) : ""}
              </Text>
              <Text className="text-[15px] text-muted-foreground">
                {today.lastDoseAt ? t("today.lastAt", { time: timeOfDay(new Date(today.lastDoseAt)) }) : t("today.noneYet")}
              </Text>
            </View>
          </View>

          <View className="mb-group mt-group gap-item">
            <Staircase days={state.days} todayIndex={today.dayIndex} />
            <Text className="text-[13px] text-muted-foreground">
              {plan ? t("today.stairsCaption", { start: plan.startUnitsPerDay, date: dayText(plan.endDate) }) : ""}
            </Text>
          </View>
        </View>
      )}

      <NotificationPrimer
        when={(today?.taken ?? 0) > 0}
        symbol="bell.badge"
        title={t("today.primerTitle")}
        body={t(`today.primerBody.${product}`)}
      />
    </ScrollView>
  );
}
