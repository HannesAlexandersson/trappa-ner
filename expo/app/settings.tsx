import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { dayText, paceOf, productOf } from "@/lib/clock";
import { tick } from "@/lib/haptics";
import { languageCodes, languages, useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { useNotificationPermission } from "@/lib/os/notifications";
import { usePlan } from "@/lib/plan-store";
import { signOut } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { state } = usePlan();
  const notifications = useNotificationPermission();
  const plan = state?.plan;
  const pace = paceOf(plan?.pace);
  const c = useThemeColors();
  const { t, choice, setLanguage } = useI18n();
  // "Same as phone" first, then every dictionary in expo/locales.
  const options = [null, ...languageCodes];
  const onPhone = Platform.OS !== "web";

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingBottom: insets.bottom + 32 }]}
    >
      <View className="gap-group px-margin pt-inset">
        <View className="gap-stack rounded-card bg-card p-inset">
          <Text className="text-[17px] font-semibold">{t("settings.yourPlan")}</Text>
          <Text className="text-[15px] leading-[20px] text-muted-foreground">
            {plan
              ? [
                  t("settings.planStarted", {
                    date: dayText(plan.startDate),
                    amount: t(`amount.perDay.${productOf(plan.productType)}`, { count: plan.startUnitsPerDay }),
                  }),
                  pace ? t("plan.pace", { pace: t(`pace.${pace}`) }) : "",
                  t("settings.planAwake", { time: plan.wakeUpTime, hours: plan.awakeHours }),
                  t("settings.planEnd", { date: dayText(plan.endDate) }),
                ]
                  .filter(Boolean)
                  .join(" ")
              : t("settings.noPlan")}
          </Text>
          <Button variant="tinted" className="mt-stack" onPress={() => router.push("/onboarding")}>
            {t("today.startNew")}
          </Button>
        </View>

        <View className="gap-stack rounded-card bg-card p-inset">
          <Text className="text-[17px] font-semibold">{t("settings.reminders")}</Text>
          <Text className="text-[15px] leading-[20px] text-muted-foreground">
            {notifications.allowed
              ? t("settings.remindersOn")
              : onPhone
                ? t("settings.remindersOff")
                : t("settings.remindersWeb")}
          </Text>
          {!notifications.allowed && onPhone ? (
            <Button
              variant="tinted"
              className="mt-stack"
              onPress={() => {
                if (notifications.state === "denied") void notifications.openSettings().catch(() => {});
                else void notifications.ask();
              }}
            >
              {notifications.state === "denied" ? t("settings.openPhoneSettings") : t("settings.turnOnReminders")}
            </Button>
          ) : null}
        </View>

        <View className="rounded-card bg-card p-inset">
          <Text className="text-[17px] font-semibold">{t("settings.language")}</Text>
          <Text className="mb-stack mt-stack text-[15px] leading-[20px] text-muted-foreground">{t("settings.languageHint")}</Text>
          <View accessibilityRole="radiogroup">
            {options.map((code, i) => {
              const selected = choice === code;
              return (
                <Pressable
                  key={code ?? "phone"}
                  accessibilityRole="radio"
                  aria-checked={selected}
                  onPress={() => {
                    tick();
                    setLanguage(code);
                  }}
                  className={`min-h-[48px] flex-row items-center gap-item active:opacity-60 ${i > 0 ? "border-t-hairline border-border" : ""}`}
                >
                  <Text className={`flex-1 text-[17px] ${selected ? "font-semibold" : ""}`}>{code ? languages[code].name : t("settings.followPhone")}</Text>
                  {selected ? <SymbolView {...symbolProps("checkmark")} size={18} tintColor={c.primary} /> : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        <Button variant="ghost" onPress={() => void signOut().then(() => router.replace("/sign-in"))}>
          {t("settings.signOut")}
        </Button>
      </View>
    </ScrollView>
  );
}
