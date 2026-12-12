import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DateField, SegmentedControl, Stepper } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { previewPlan, type PreviewPlanOutput, savePlan, type SavePlanInput } from "@/lib/api.gen";
import { dayText, gapText, localClock } from "@/lib/clock";
import { success, tick } from "@/lib/haptics";
import { useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { usePlan } from "@/lib/plan-store";

type Pace = SavePlanInput["pace"];
type Product = SavePlanInput["productType"];

const paces: Pace[] = ["gentle", "normal", "fast"];

const two = (n: number) => String(n).padStart(2, "0");

export default function OnboardingScreen() {
  const { signedIn, loading, state, refresh } = usePlan();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const existing = state?.plan ?? null;
  const [step, setStep] = useState(0);
  const [firstName, setFirstName] = useState(state?.firstName ?? "");
  const [product, setProduct] = useState<Product>(existing?.productType === "cigarettes" ? "cigarettes" : "snus");
  const [units, setUnits] = useState(existing?.startUnitsPerDay ?? 10);
  const [strength, setStrength] = useState("");
  const [wake, setWake] = useState(() => {
    const d = new Date();
    const [h = 7, m = 0] = (existing?.wakeUpTime ?? "07:00").split(":").map(Number);
    d.setHours(h, m, 0, 0);
    return d;
  });
  const [awakeHours, setAwakeHours] = useState(existing?.awakeHours ?? 16);
  const [pace, setPace] = useState<Pace>(existing?.pace === "gentle" || existing?.pace === "fast" ? existing.pace : "normal");
  const [preview, setPreview] = useState<PreviewPlanOutput | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strengthMg = Number(strength.replace(",", ".").replace(/[^\d.]/g, ""));
  const input: SavePlanInput = {
    productType: product,
    unitsPerDay: units,
    wakeUpTime: `${two(wake.getHours())}:${two(wake.getMinutes())}`,
    awakeHours,
    pace,
    localDate: localClock().localDate,
    ...(firstName.trim() ? { firstName: firstName.trim() } : {}),
    ...(strength.trim() && Number.isFinite(strengthMg) ? { strengthMg: Math.min(100, strengthMg) } : {}),
  };
  const key = JSON.stringify([step, product, units, input.wakeUpTime, awakeHours, pace]);

  useEffect(() => {
    if (step !== 2) return;
    let live = true;
    setPreview(null);
    previewPlan(input)
      .then((p) => live && setPreview(p))
      .catch(() => live && setError(t("onboarding.errorPreview")));
    return () => {
      live = false;
    };
    // `input` is rebuilt every render; `key` holds what the preview depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (!loading && !signedIn) return <Redirect href="/sign-in" />;

  const start = async () => {
    setSaving(true);
    setError(null);
    try {
      await savePlan(input);
      success();
      await refresh();
      router.replace("/");
    } catch {
      setError(t("onboarding.errorSave"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[readable, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32, flexGrow: 1 }]}
      >
        <View className="flex-1 px-margin">
          <Text className="text-[13px] text-muted-foreground">{t("onboarding.step", { step: step + 1, total: 3 })}</Text>

          {step === 0 ? (
            <View className="mt-stack gap-group">
              <Text className="text-[28px] font-bold leading-[34px] text-foreground">{t("onboarding.q1")}</Text>
              <SegmentedControl
                options={[
                  { label: t("product.snus"), value: "snus" },
                  { label: t("product.cigarettes"), value: "cigarettes" },
                ]}
                value={product}
                onChange={setProduct}
              />
              <View className="rounded-card bg-card p-inset">
                <Stepper
                  label={t(`onboarding.perDay.${product}`)}
                  detail={t("onboarding.perDayDetail")}
                  value={units}
                  min={1}
                  max={80}
                  onChange={setUnits}
                />
              </View>
              <View className="gap-stack">
                <Text className="text-[15px] text-muted-foreground">{t(`onboarding.strength.${product}`)}</Text>
                <Input value={strength} onChangeText={setStrength} keyboardType="decimal-pad" placeholder={t("onboarding.strengthPlaceholder")} accessibilityLabel={t("onboarding.strengthLabel")} />
              </View>
              <View className="gap-stack">
                <Text className="text-[15px] text-muted-foreground">{t("onboarding.firstNameHint")}</Text>
                <Input value={firstName} onChangeText={setFirstName} textContentType="givenName" autoComplete="given-name" placeholder={t("onboarding.firstName")} accessibilityLabel={t("onboarding.firstName")} />
              </View>
            </View>
          ) : null}

          {step === 1 ? (
            <View className="mt-stack gap-group">
              <Text className="text-[28px] font-bold leading-[34px] text-foreground">{t("onboarding.q2")}</Text>
              <Text className="text-[17px] leading-[22px] text-muted-foreground">
                {t(`onboarding.spread.${product}`)}
              </Text>
              <View className="gap-item rounded-card bg-card p-inset">
                <DateField label={t("onboarding.wake")} mode="time" value={wake} onChange={setWake} />
                <Stepper label={t("onboarding.awakeHours")} value={awakeHours} min={8} max={20} onChange={setAwakeHours} format={(v) => t("time.hours", { h: v })} />
              </View>
            </View>
          ) : null}

          {step === 2 ? (
            <View className="mt-stack gap-item">
              <Text className="text-[28px] font-bold leading-[34px] text-foreground">{t("onboarding.q3")}</Text>
              <View className="mt-item gap-stack">
                {paces.map((p) => {
                  const selected = p === pace;
                  return (
                    <Pressable
                      key={p}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        tick();
                        setPace(p);
                      }}
                      className={`min-h-[64px] flex-row items-center gap-item rounded-card p-inset active:opacity-80 ${selected ? "bg-primary" : "bg-card"}`}
                    >
                      <View className="flex-1">
                        <Text className={`text-[17px] font-semibold ${selected ? "text-primary-foreground" : "text-foreground"}`}>{t(`pace.${p}`)}</Text>
                        <Text className={`text-[13px] ${selected ? "text-primary-foreground" : "text-muted-foreground"}`}>{t(`pace.${p}.detail`)}</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
              <View className="mt-item min-h-[120px] gap-stack rounded-card bg-card p-inset">
                {preview ? (
                  <>
                    <Text className="text-[17px] font-semibold text-foreground">{t("onboarding.yourPlan")}</Text>
                    <Text className="text-[15px] leading-[20px] text-foreground">{t("onboarding.previewToday", { units, gap: gapText(preview.startGapMinutes) })}</Text>
                    {preview.weekTwoGapMinutes && preview.weekTwoUnits ? (
                      <Text className="text-[15px] leading-[20px] text-foreground">{t("onboarding.previewWeek", { units: preview.weekTwoUnits, gap: gapText(preview.weekTwoGapMinutes) })}</Text>
                    ) : null}
                    <Text className="text-[15px] leading-[20px] text-foreground">{t("onboarding.previewEnd", { date: dayText(preview.endDate), count: preview.totalDays })}</Text>
                  </>
                ) : (
                  <>
                    <View className="h-[20px] w-1/3 rounded-control bg-muted" />
                    <View className="h-[16px] rounded-control bg-muted" />
                    <View className="h-[16px] w-4/5 rounded-control bg-muted" />
                  </>
                )}
              </View>
              {existing ? (
                <Text className="text-[13px] text-muted-foreground">{t("onboarding.replaces")}</Text>
              ) : null}
            </View>
          ) : null}

          {error ? <Text className="mt-item text-[15px] text-destructive">{error}</Text> : null}
        </View>

        <View className="mt-group gap-stack px-margin">
          {step < 2 ? (
            <Button className="min-h-[52px]" onPress={() => setStep(step + 1)}>
              {t("common.continue")}
            </Button>
          ) : (
            <Button className="min-h-[52px]" disabled={saving || !preview} onPress={start}>
              {saving ? t("onboarding.saving") : existing ? t("onboarding.replace") : t("onboarding.start")}
            </Button>
          )}
          {step > 0 ? (
            <Button variant="ghost" onPress={() => setStep(step - 1)}>
              {t("common.back")}
            </Button>
          ) : existing ? (
            <Button variant="ghost" onPress={() => router.back()}>
              {t("common.cancel")}
            </Button>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
