import { Redirect } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { usePlan } from "@/lib/plan-store";
import { signIn, signUp } from "@/lib/supabase-auth";
import { supabase } from "@/integrations/supabase/client";

export default function SignInScreen() {
  const { signedIn } = usePlan();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (signedIn) return <Redirect href="/" />;

  const submit = async () => {
    const address = email.trim().toLowerCase();
    if (!address.includes("@")) return setMessage(t("signIn.errorEmail"));
    if (password.length < 6) return setMessage(t("signIn.errorPassword"));
    setBusy(true);
    setMessage(null);
    try {
      if (creating) {
        await signUp(address, password);
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          setCreating(false);
          setMessage(t("signIn.confirmEmail"));
        }
      } else {
        await signIn(address, password);
      }
    } catch {
      setMessage(creating ? t("signIn.errorCreate") : t("signIn.errorSignIn"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[readable, { paddingTop: insets.top + 96, paddingBottom: insets.bottom + 32 }]}
      >
        <View className="gap-stack px-margin">
          <Text className="text-[34px] font-bold leading-[40px] text-foreground">Trappa ner</Text>
          <Text className="text-[17px] leading-[22px] text-muted-foreground">
            {creating ? t("signIn.introCreate") : t("signIn.introSignIn")}
          </Text>
        </View>
        <View className="mt-group gap-item px-margin">
          <Input
            placeholder={t("signIn.email")}
            accessibilityLabel={t("signIn.email")}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
          />
          <Input
            placeholder={t("signIn.password")}
            accessibilityLabel={t("signIn.password")}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType={creating ? "newPassword" : "password"}
            autoComplete={creating ? "new-password" : "current-password"}
            onSubmitEditing={submit}
          />
          {message ? <Text className="text-[15px] text-destructive">{message}</Text> : null}
          <Button disabled={busy} onPress={submit} className="mt-stack min-h-[52px]">
            {busy ? t("signIn.busy") : creating ? t("signIn.create") : t("signIn.submit")}
          </Button>
          <Button
            variant="ghost"
            onPress={() => {
              setCreating(!creating);
              setMessage(null);
            }}
          >
            {creating ? t("signIn.haveAccount") : t("signIn.createAccount")}
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
