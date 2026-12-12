import { Redirect } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";
import { View } from "react-native";

import { usePlatformTabsOptions } from "@/components/native";
import { Skeleton } from "@/components/ScreenState";
import { useI18n } from "@/lib/i18n";
import { usePlan } from "@/lib/plan-store";
import { tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const options = usePlatformTabsOptions();
  const c = useThemeColors();
  const { signedIn, loading, state } = usePlan();
  const { t } = useI18n();
  if (loading) {
    return (
      <View className="flex-1 bg-background pt-hero">
        <Skeleton />
      </View>
    );
  }
  if (!signedIn) return <Redirect href="/sign-in" />;
  if (state?.needsOnboarding) return <Redirect href="/onboarding" />;
  return (
    <NativeTabs {...options} tintColor={c.primary} indicatorColor={c.muted} labelVisibilityMode="labeled">
      {tabs.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
          <NativeTabs.Trigger.Label>{t(tab.title)}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
