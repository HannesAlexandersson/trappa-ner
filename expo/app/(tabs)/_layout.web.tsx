import { Redirect } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";
import { View } from "react-native";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { Skeleton } from "@/components/ScreenState";
import { useI18n } from "@/lib/i18n";
import { usePlan } from "@/lib/plan-store";
import { tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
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
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: c.primary }} tabBar={(props) => <FloatingTabBar {...props} />}>
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.title),
            tabBarIcon: ({ color, size }) => <SymbolView name={{ web: tab.web }} tintColor={color} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
