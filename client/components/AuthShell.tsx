import React from "react";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { appleBlue, appleRed, zincColors } from "@/constants/Colors";
import { ThemedText } from "./ThemedText";
import { IconSymbol } from "./ui/IconSymbol";

interface AuthShellProps {
  title: string;
  subtitle: string;
  showBack?: boolean;
  onBack?: () => void;
  children: React.ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  showBack = false,
  onBack,
  children,
}: AuthShellProps) {
  const isDark = useColorScheme() === "dark";

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={{
        flex: 1,
        backgroundColor: isDark ? zincColors[950] : zincColors[50],
      }}
    >
      <LinearGradient
        colors={
          isDark
            ? (["#0B1220", zincColors[950]] as const)
            : (["#EFF6FF", zincColors[50]] as const)
        }
        style={styles.gradient}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.flex}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.topRow}>
              {showBack ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Back"
                  onPress={handleBack}
                  hitSlop={10}
                  style={[
                    styles.backButton,
                    {
                      backgroundColor: isDark
                        ? "rgba(255,255,255,0.08)"
                        : "rgba(9,9,11,0.06)",
                    },
                  ]}
                >
                  <IconSymbol
                    name="chevron.left"
                    size={22}
                    color={isDark ? zincColors[100] : zincColors[900]}
                  />
                </Pressable>
              ) : (
                <View />
              )}
            </View>

            <View style={styles.hero}>
              <View
                style={[
                  styles.logo,
                  {
                    borderColor: isDark
                      ? "rgba(255,255,255,0.12)"
                      : "rgba(9,9,11,0.06)",
                  },
                ]}
              >
                <Image
                  source={require("../assets/images/icon.png")}
                  style={styles.logoImage}
                  resizeMode="cover"
                />
              </View>
              <ThemedText style={styles.title}>{title}</ThemedText>
              <ThemedText
                style={[
                  styles.subtitle,
                  { color: isDark ? zincColors[400] : zincColors[500] },
                ]}
              >
                {subtitle}
              </ThemedText>
            </View>

            <View
              style={[
                styles.card,
                {
                  backgroundColor: isDark ? zincColors[900] : "#FFFFFF",
                  borderColor: isDark ? zincColors[800] : zincColors[200],
                },
              ]}
            >
              {children}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

export function AuthError({ messages }: { messages: string[] }) {
  const isDark = useColorScheme() === "dark";
  const visibleMessages = messages.filter(Boolean);

  if (visibleMessages.length === 0) return null;

  return (
    <View
      style={[
        styles.errorBox,
        {
          backgroundColor: isDark
            ? "rgba(255,59,48,0.14)"
            : "rgba(255,59,48,0.08)",
          borderColor: isDark ? "rgba(255,59,48,0.32)" : "rgba(255,59,48,0.24)",
        },
      ]}
    >
      {visibleMessages.map((message, index) => (
        <ThemedText key={index} style={styles.errorText}>
          {message}
        </ThemedText>
      ))}
    </View>
  );
}

export const authLinkColor = appleBlue;
export const authErrorColor = appleRed;

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  topRow: {
    height: 48,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  hero: {
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 28,
    gap: 8,
  },
  logo: {
    width: 76,
    height: 76,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: "#FFFFFF",
    marginBottom: 8,
    shadowColor: "#0EA5E9",
    shadowOpacity: 0.28,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  logoImage: {
    width: "100%",
    height: "100%",
    borderRadius: 19,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    maxWidth: 320,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    shadowColor: "#000000",
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    gap: 4,
  },
  errorText: {
    color: appleRed,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },
});

export default AuthShell;
