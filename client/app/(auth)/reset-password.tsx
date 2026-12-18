import * as React from "react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { AuthError, AuthShell } from "@/components/AuthShell";
import { ThemedText } from "@/components/ThemedText";
import Button from "@/components/ui/button";
import TextInput from "@/components/ui/text-input";
import { isClerkAPIResponseError, useSignIn } from "@clerk/clerk-expo";
import { ClerkAPIError } from "@clerk/types";
import { appleBlue } from "@/constants/Colors";
import { getClerkErrorMessage } from "@/lib/clerkErrors";
import { useLanguage } from "@/i18n/LanguageContext";

export default function ResetPassword() {
  const { isLoaded, signIn, setActive } = useSignIn();
  const router = useRouter();
  const { t } = useLanguage();

  const [emailAddress, setEmailAddress] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [pendingVerification, setPendingVerification] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [errors, setErrors] = React.useState<ClerkAPIError[]>([]);
  const [hasGenericError, setHasGenericError] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);

  const resetErrors = () => {
    setErrors([]);
    setHasGenericError(false);
  };

  const onResetPasswordPress = React.useCallback(async () => {
    if (!isLoaded) return;
    if (process.env.EXPO_OS === "ios") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setIsLoading(true);
    resetErrors();

    try {
      await signIn.create({
        strategy: "reset_password_email_code",
        identifier: emailAddress,
      });

      setPendingVerification(true);
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        setErrors(err.errors);
      } else {
        setHasGenericError(true);
      }
      console.error(JSON.stringify(err, null, 2));
    } finally {
      setIsLoading(false);
    }
  }, [isLoaded, emailAddress, signIn]);

  const onVerifyPress = React.useCallback(async () => {
    if (!isLoaded) return;
    if (process.env.EXPO_OS === "ios") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setIsLoading(true);
    resetErrors();

    try {
      const signInAttempt = await signIn.attemptFirstFactor({
        strategy: "reset_password_email_code",
        code,
        password,
      });

      if (signInAttempt.status === "complete") {
        await setActive({ session: signInAttempt.createdSessionId });
        router.replace("/");
      } else {
        console.error(JSON.stringify(signInAttempt, null, 2));
        setHasGenericError(true);
      }
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        setErrors(err.errors);
      } else {
        setHasGenericError(true);
      }
      console.error(JSON.stringify(err, null, 2));
    } finally {
      setIsLoading(false);
    }
  }, [isLoaded, code, password, signIn, setActive, router]);

  const errorMessages = [
    ...errors.map((error) => getClerkErrorMessage(error, t)),
    ...(hasGenericError ? [t("auth.error.generic")] : []),
  ];

  if (pendingVerification) {
    return (
      <AuthShell
        title={t("auth.resetCodeTitle")}
        subtitle={t("auth.resetCodeSubtitle", { email: emailAddress })}
        showBack
        onBack={() => {
          setPendingVerification(false);
          setCode("");
          setPassword("");
          resetErrors();
        }}
      >
        <TextInput
          value={code}
          label={t("auth.code")}
          placeholder={t("auth.verificationPlaceholder")}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          variant="outlined"
          containerStyle={styles.input}
          onChangeText={setCode}
        />
        <TextInput
          value={password}
          label={t("auth.newPassword")}
          placeholder={t("auth.enterPassword")}
          secureTextEntry
          autoComplete="new-password"
          variant="outlined"
          containerStyle={styles.input}
          onChangeText={setPassword}
        />

        <AuthError messages={errorMessages} />

        <Button
          onPress={onVerifyPress}
          disabled={!code || !password || isLoading}
          loading={isLoading}
          style={styles.submitButton}
        >
          {t("auth.resetPassword")}
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={t("auth.forgotTitle")}
      subtitle={t("auth.forgotSubtitle")}
      showBack
    >
      <TextInput
        autoCapitalize="none"
        autoComplete="email"
        value={emailAddress}
        label={t("auth.email")}
        placeholder={t("auth.enterEmail")}
        keyboardType="email-address"
        variant="outlined"
        containerStyle={styles.input}
        onChangeText={setEmailAddress}
      />

      <AuthError messages={errorMessages} />

      <Button
        onPress={onResetPasswordPress}
        disabled={!emailAddress || isLoading}
        loading={isLoading}
        style={styles.submitButton}
      >
        {t("auth.sendCode")}
      </Button>

      <View style={styles.footer}>
        <Pressable onPress={() => router.replace("/(auth)")} hitSlop={8}>
          <ThemedText style={styles.linkText}>
            {t("auth.backToSignIn")}
          </ThemedText>
        </Pressable>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  input: {
    marginBottom: 12,
  },
  linkText: {
    color: appleBlue,
    fontWeight: "700",
    fontSize: 14,
    lineHeight: 20,
  },
  submitButton: {
    borderRadius: 14,
    height: 52,
  },
  footer: {
    marginTop: 20,
    alignItems: "center",
  },
});
