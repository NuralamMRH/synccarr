import * as React from "react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { AuthError, AuthShell } from "@/components/AuthShell";
import { ThemedText } from "@/components/ThemedText";
import Button from "@/components/ui/button";
import TextInput from "@/components/ui/text-input";
import { isClerkAPIResponseError, useSignUp } from "@clerk/clerk-expo";
import { ClerkAPIError } from "@clerk/types";
import { appleBlue } from "@/constants/Colors";
import { getClerkErrorMessage } from "@/lib/clerkErrors";
import { useLanguage } from "@/i18n/LanguageContext";

export default function SignUpScreen() {
  const { isLoaded, signUp, setActive } = useSignUp();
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

  const onSignUpPress = async () => {
    if (!isLoaded) return;
    if (process.env.EXPO_OS === "ios") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setIsLoading(true);
    resetErrors();

    try {
      await signUp.create({
        emailAddress,
        password,
      });
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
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
  };

  const onVerifyPress = async () => {
    if (!isLoaded) return;
    if (process.env.EXPO_OS === "ios") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setIsLoading(true);
    resetErrors();

    try {
      const signUpAttempt = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (signUpAttempt.status === "complete") {
        await setActive({ session: signUpAttempt.createdSessionId });
        router.replace("/");
      } else {
        console.error(JSON.stringify(signUpAttempt, null, 2));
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
  };

  const errorMessages = [
    ...errors.map((error) => getClerkErrorMessage(error, t)),
    ...(hasGenericError ? [t("auth.error.generic")] : []),
  ];

  if (pendingVerification) {
    return (
      <AuthShell
        title={t("auth.verifyTitle")}
        subtitle={t("auth.verifySubtitle", { email: emailAddress })}
        showBack
        onBack={() => {
          setPendingVerification(false);
          setCode("");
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

        <AuthError messages={errorMessages} />

        <Button
          onPress={onVerifyPress}
          disabled={!code || isLoading}
          loading={isLoading}
          style={styles.submitButton}
        >
          {t("auth.verify")}
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={t("auth.createAccountTitle")}
      subtitle={t("auth.signUpSubtitle")}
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
      <TextInput
        value={password}
        label={t("auth.password")}
        placeholder={t("auth.enterPassword")}
        secureTextEntry
        autoComplete="new-password"
        variant="outlined"
        containerStyle={styles.input}
        onChangeText={setPassword}
      />

      <AuthError messages={errorMessages} />

      <Button
        onPress={onSignUpPress}
        disabled={!emailAddress || !password || isLoading}
        loading={isLoading}
        style={styles.submitButton}
      >
        {t("auth.createAccount")}
      </Button>

      <View style={styles.footer}>
        <ThemedText style={styles.footerText}>
          {t("auth.haveAccount")}
        </ThemedText>
        <Pressable onPress={() => router.replace("/(auth)")} hitSlop={8}>
          <ThemedText style={styles.linkText}>{t("auth.signIn")}</ThemedText>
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
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  footerText: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.7,
  },
});
