import React from "react";
import * as Haptics from "expo-haptics";
import { Href, useRouter } from "expo-router";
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

export default function SignIn() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();
  const { t } = useLanguage();

  const [emailAddress, setEmailAddress] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [isSigningIn, setIsSigningIn] = React.useState(false);
  const [errors, setErrors] = React.useState<ClerkAPIError[]>([]);
  const [hasGenericError, setHasGenericError] = React.useState(false);

  const onSignInPress = React.useCallback(async () => {
    if (!isLoaded) return;

    if (process.env.EXPO_OS === "ios") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setIsSigningIn(true);
    setErrors([]);
    setHasGenericError(false);

    try {
      const signInAttempt = await signIn.create({
        identifier: emailAddress,
        password,
      });

      if (signInAttempt.status === "complete") {
        await setActive({ session: signInAttempt.createdSessionId });
        router.replace("/(index)");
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
      setIsSigningIn(false);
    }
  }, [isLoaded, emailAddress, password, setActive, router]);

  const onNavigatePress = React.useCallback(
    async (path: Href) => {
      if (process.env.EXPO_OS === "ios") {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      router.push(path);
    },
    [router]
  );

  const errorMessages = [
    ...errors.map((error) => getClerkErrorMessage(error, t)),
    ...(hasGenericError ? [t("auth.error.generic")] : []),
  ];

  return (
    <AuthShell
      title={t("auth.welcomeBack")}
      subtitle={t("auth.signInSubtitle")}
    >
      <TextInput
        autoCapitalize="none"
        autoComplete="username"
        textContentType="username"
        importantForAutofill="yes"
        value={emailAddress}
        label={t("auth.email")}
        keyboardType="email-address"
        placeholder={t("auth.enterEmail")}
        variant="outlined"
        containerStyle={styles.input}
        onChangeText={setEmailAddress}
      />
      <TextInput
        value={password}
        label={t("auth.password")}
        placeholder={t("auth.enterPassword")}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        importantForAutofill="yes"
        variant="outlined"
        containerStyle={styles.input}
        onChangeText={setPassword}
      />
      <Pressable
        onPress={() => onNavigatePress("/reset-password")}
        style={styles.forgotButton}
        hitSlop={8}
      >
        <ThemedText style={styles.linkText}>
          {t("auth.forgotPassword")}
        </ThemedText>
      </Pressable>

      <AuthError messages={errorMessages} />

      <Button
        onPress={onSignInPress}
        loading={isSigningIn}
        disabled={!emailAddress || !password || isSigningIn}
        style={styles.submitButton}
      >
        {t("auth.signIn")}
      </Button>

      <View style={styles.footer}>
        <ThemedText style={styles.footerText}>
          {t("auth.noAccount")}
        </ThemedText>
        <Pressable onPress={() => onNavigatePress("/sign-up")} hitSlop={8}>
          <ThemedText style={styles.linkText}>{t("auth.signUp")}</ThemedText>
        </Pressable>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  input: {
    marginBottom: 10,
  },
  forgotButton: {
    alignSelf: "flex-end",
    marginTop: 2,
    marginBottom: 18,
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
