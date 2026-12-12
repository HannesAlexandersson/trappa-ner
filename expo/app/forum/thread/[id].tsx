import { router, Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LoadFailed, Skeleton } from "@/components/ScreenState";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { createForumReply, deleteForumReply, deleteForumThread, getForumThread, type GetForumThreadOutput } from "@/lib/api.gen";
import { shortDate } from "@/lib/clock";
import { useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";

/** Delete is permanent for the author, so it asks once, in place. */
function DeleteControl({ onConfirm }: { onConfirm: () => void }) {
  const [asking, setAsking] = useState(false);
  const { t } = useI18n();
  if (!asking) {
    return (
      <Pressable accessibilityRole="button" onPress={() => setAsking(true)} className="min-h-[44px] justify-center self-start active:opacity-60">
        <Text className="text-[15px] text-destructive">{t("common.delete")}</Text>
      </Pressable>
    );
  }
  return (
    <View className="flex-row items-center gap-inset">
      <Text className="flex-1 text-[15px] text-muted-foreground">{t("forum.deleteAsk")}</Text>
      <Pressable accessibilityRole="button" onPress={() => setAsking(false)} className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60">
        <Text className="text-[15px] text-foreground">{t("common.cancel")}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={onConfirm} className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60">
        <Text className="text-[15px] font-semibold text-destructive">{t("common.delete")}</Text>
      </Pressable>
    </View>
  );
}

export default function ThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { t } = useI18n();
  const [data, setData] = useState<GetForumThreadOutput | null>(null);
  const [failed, setFailed] = useState(false);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    getForumThread({ id })
      .then(setData)
      .catch(() => setFailed(true));
  }, [id]);
  useEffect(load, [load]);

  const send = async () => {
    const body = reply.trim();
    if (!body || sending) return;
    setSending(true);
    try {
      const created = await createForumReply({ threadId: id, body });
      setData((d) => (d ? { ...d, replies: [...d.replies, created] } : d));
      setReply("");
    } catch {
      toast.show({ message: t("forum.replyFailed") });
    } finally {
      setSending(false);
    }
  };

  const removeThread = async () => {
    try {
      await deleteForumThread({ id });
      toast.show({ message: t("forum.threadDeletedToast") });
      router.back();
    } catch {
      toast.show({ message: t("forum.deleteThreadFailed") });
    }
  };

  const removeReply = async (replyId: string) => {
    try {
      await deleteForumReply({ id: replyId });
      load();
    } catch {
      toast.show({ message: t("forum.deleteReplyFailed") });
    }
  };

  const thread = data?.thread;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}>
      <Stack.Screen options={{ title: thread && !thread.deleted ? thread.title : t("nav.thread") }} />
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[readable, { paddingBottom: 32 }]}
        data={data?.replies ?? []}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          thread ? (
            <View className="gap-stack px-margin pb-group pt-inset">
              {thread.deleted ? (
                <Text className="text-[17px] italic text-muted-foreground">{`${t("forum.threadDeleted")}.`}</Text>
              ) : (
                <>
                  <Text className="text-[22px] font-bold leading-[28px] text-foreground">{thread.title}</Text>
                  <Text className="text-[13px] text-muted-foreground">{`${thread.authorName} · ${shortDate(thread.createdAt)}`}</Text>
                  <Text className="mt-stack text-[17px] leading-[24px] text-foreground">{thread.body}</Text>
                </>
              )}
              {thread.canDelete ? <DeleteControl onConfirm={removeThread} /> : null}
              <Text className="mt-group text-[17px] font-semibold text-foreground">
                {data.replies.length === 0 ? t("forum.noReplies") : t("forum.replies", { count: data.replies.length })}
              </Text>
              {thread.deleted ? (
                <Text className="text-[15px] text-muted-foreground">{t("forum.threadClosed")}</Text>
              ) : null}
            </View>
          ) : failed ? (
            <LoadFailed message={t("error.loadThread")} onRetry={load} />
          ) : (
            <Skeleton rows={3} />
          )
        }
        renderItem={({ item }) => (
          <View className="mx-margin gap-inline border-b-hairline border-border py-item">
            <Text className="text-[13px] text-muted-foreground">{`${item.authorName} · ${shortDate(item.createdAt)}`}</Text>
            {item.deleted ? (
              <Text className="text-[17px] italic text-muted-foreground">{t("forum.replyDeleted")}</Text>
            ) : (
              <Text className="text-[17px] leading-[24px] text-foreground">{item.body}</Text>
            )}
            {item.canDelete ? <DeleteControl onConfirm={() => void removeReply(item.id)} /> : null}
          </View>
        )}
      />
      {thread && !thread.deleted ? (
        <View className="flex-row items-end gap-stack border-t-hairline border-border bg-background px-margin pt-stack" style={{ paddingBottom: insets.bottom + 8 }}>
          <Input
            className="max-h-[120px] flex-1"
            placeholder={t("forum.writeReply")}
            accessibilityLabel={t("forum.writeReply")}
            value={reply}
            onChangeText={setReply}
            multiline
            maxLength={5000}
          />
          <Button disabled={sending || !reply.trim()} onPress={send} className={!reply.trim() ? "opacity-50" : ""}>
            {sending ? t("forum.sending") : t("forum.send")}
          </Button>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}
