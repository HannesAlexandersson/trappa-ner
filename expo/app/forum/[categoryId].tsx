import { router, Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HeaderActions } from "@/components/native";
import { LoadFailed, Skeleton } from "@/components/ScreenState";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { listForumThreads, type ListForumThreadsOutput } from "@/lib/api.gen";
import { shortDate } from "@/lib/clock";
import { useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";

type Thread = ListForumThreadsOutput["threads"][number];

export default function CategoryScreen() {
  const { categoryId, name } = useLocalSearchParams<{ categoryId: string; name?: string }>();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    listForumThreads({ categoryId })
      .then((r) => setThreads(r.threads))
      .catch(() => setFailed(true));
  }, [categoryId]);
  useFocusEffect(load);

  const compose = () => router.push({ pathname: "/forum/new", params: { categoryId } });

  return (
    <>
      <Stack.Screen options={{ title: name ?? t("nav.threads") }} />
      <HeaderActions actions={[{ icon: "square.and.pencil", label: t("nav.newThread"), android: "edit_square", onPress: compose }]} />
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { paddingBottom: insets.bottom + 32 }]}
        data={threads ?? []}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          failed ? (
            <LoadFailed message={t("error.loadThreads")} onRetry={load} />
          ) : threads ? (
            <View className="items-center gap-item px-margin pt-pause">
              <Text className="text-center text-muted-foreground">{t("forum.emptyThreads")}</Text>
              <Button onPress={compose}>{t("forum.startFirst")}</Button>
            </View>
          ) : (
            <Skeleton rows={4} />
          )
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: "/forum/thread/[id]", params: { id: item.id } })}
            className="mx-margin min-h-[64px] justify-center border-b-hairline border-border py-item active:opacity-60"
          >
            <Text className={`text-[17px] ${item.deleted ? "italic text-muted-foreground" : "font-semibold"}`} numberOfLines={2}>
              {item.deleted ? t("forum.threadDeleted") : item.title}
            </Text>
            <Text className="mt-inline text-[13px] text-muted-foreground">
              {`${item.authorName} · ${shortDate(item.createdAt)} · ${t("forum.replies", { count: item.replyCount })}`}
            </Text>
          </Pressable>
        )}
      />
    </>
  );
}
