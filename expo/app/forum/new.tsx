import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { createForumThread } from "@/lib/api.gen";
import { useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";

export default function NewThreadScreen() {
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const post = async () => {
    if (!title.trim()) return setError(t("forum.newErrorTitle"));
    if (!body.trim()) return setError(t("forum.newErrorBody"));
    setBusy(true);
    setError(null);
    try {
      const thread = await createForumThread({ categoryId, title, body });
      router.replace({ pathname: "/forum/thread/[id]", params: { id: thread.id } });
    } catch {
      setError(t("forum.newErrorPost"));
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[readable, { paddingBottom: insets.bottom + 32 }]}
      >
        <View className="gap-item px-margin pt-inset">
          <Input autoFocus placeholder={t("forum.newTitle")} accessibilityLabel={t("forum.newTitle")} value={title} onChangeText={setTitle} maxLength={140} />
          <Input
            placeholder={t("forum.newBody")}
            accessibilityLabel={t("forum.newMessageLabel")}
            value={body}
            onChangeText={setBody}
            multiline
            maxLength={5000}
            className="min-h-[160px]"
            style={{ textAlignVertical: "top" }}
          />
          <Text className="text-[13px] text-muted-foreground">{t("forum.newEnglish")}</Text>
          {error ? <Text className="text-[15px] text-destructive">{error}</Text> : null}
          <Button disabled={busy} onPress={post} className="min-h-[52px]">
            {busy ? t("forum.posting") : t("forum.post")}
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
