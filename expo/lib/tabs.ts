import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import type { TKey } from "@/lib/i18n";

export const tabs: { name: string; title: TKey; sf: { default: SFSymbol; selected: SFSymbol }; md: AndroidSymbol; web: AndroidSymbol }[] = [
  { name: "index", title: "tabs.today", sf: { default: "timer", selected: "timer" }, md: "timer", web: "timer" },
  { name: "plan", title: "tabs.plan", sf: { default: "chart.bar", selected: "chart.bar.fill" }, md: "bar_chart", web: "bar_chart" },
  { name: "forum", title: "tabs.forum", sf: { default: "bubble.left.and.bubble.right", selected: "bubble.left.and.bubble.right.fill" }, md: "forum", web: "forum" },
];
