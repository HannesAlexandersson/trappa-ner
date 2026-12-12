import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { FlatList, Pressable, View } from "react-native";

import { LoadFailed, Skeleton } from "@/components/ScreenState";
import { Text } from "@/components/ui/Text";
import { listForumCategories, type ListForumCategoriesOutput } from "@/lib/api.gen";
import { useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { useTabScreenPadding } from "@/lib/screen";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

type Category = ListForumCategoriesOutput["categories"][number];

export default function ForumScreen() {
  const pad = useTabScreenPadding();
  const c = useThemeColors();
  const { t } = useI18n();
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    listForumCategories()
      .then((r) => setCategories(r.categories))
      .catch(() => setFailed(true));
  }, []);
  useFocusEffect(load);

  return (
    <FlatList
      className="flex-1 bg-background"
      contentContainerStyle={[readable, pad]}
      data={categories ?? []}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <View className="gap-stack px-margin pb-inset pt-inset">
          <Text className="text-[34px] font-bold leading-[40px] text-foreground">{t("forum.title")}</Text>
          <Text className="text-[15px] text-muted-foreground">{t("forum.intro")}</Text>
          {/* Pinned above every category. Posts are never translated, so the forum keeps one shared language. */}
          <View className="mt-stack flex-row gap-item rounded-card bg-card p-inset">
            <SymbolView {...symbolProps("pin.fill")} size={18} tintColor={c.primary} />
            <View className="flex-1 gap-inline">
              <Text className="text-[15px] font-semibold text-foreground">{t("forum.rulesTitle")}</Text>
              <Text className="text-[15px] leading-[20px] text-muted-foreground">{t("forum.rulesEnglish")}</Text>
            </View>
          </View>
        </View>
      }
      ListEmptyComponent={
        failed ? (
          <LoadFailed message={t("error.loadForum")} onRetry={load} />
        ) : categories ? (
          <Text className="px-margin text-muted-foreground">{t("forum.noCategories")}</Text>
        ) : (
          <Skeleton rows={3} />
        )
      }
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: "/forum/[categoryId]", params: { categoryId: item.id, name: item.name } })}
          className="mx-margin min-h-[60px] flex-row items-center gap-item border-b-hairline border-border py-item active:opacity-60"
        >
          <View className="flex-1">
            <Text className="text-[17px] font-semibold">{item.name}</Text>
            <Text className="text-[13px] text-muted-foreground">{t("forum.threads", { count: item.threadCount })}</Text>
          </View>
          <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
        </Pressable>
      )}
    />
  );
}
