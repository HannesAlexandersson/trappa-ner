import { View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useI18n } from "@/lib/i18n";

/** The shape of a screen while its content loads. */
export function Skeleton({ rows = 4 }: { rows?: number }) {
  const { t } = useI18n();
  return (
    <View className="gap-item px-margin pt-group" accessibilityLabel={t("common.loading")}>
      <View className="h-[28px] w-2/3 rounded-control bg-muted" />
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} className="h-[64px] rounded-card bg-muted" />
      ))}
    </View>
  );
}

/** `message` says what could not be loaded, already in the user's language. */
export function LoadFailed({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <View className="items-center gap-item px-margin pt-pause">
      <Text className="text-center text-muted-foreground">{message}</Text>
      <Button variant="tinted" onPress={onRetry}>
        {t("common.retry")}
      </Button>
    </View>
  );
}
