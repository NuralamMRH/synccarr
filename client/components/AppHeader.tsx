import React from "react";
import { LinearGradient } from "expo-linear-gradient";
import {
  Image,
  Pressable,
  StyleSheet,
  View,
  useColorScheme,
} from "react-native";
import { appleBlue, zincColors } from "@/constants/Colors";
import { ThemedText } from "./ThemedText";
import { IconSymbol, IconSymbolName } from "./ui/IconSymbol";

export function HeaderBrandTitle({
  title,
  brand = "SyncCarr",
}: {
  title: string;
  brand?: string;
}) {
  const isDark = useColorScheme() === "dark";
  return (
    <View style={styles.titleContainer}>
      <ThemedText
        numberOfLines={1}
        style={[
          styles.title,
          { color: isDark ? zincColors[50] : zincColors[900] },
        ]}
      >
        {title}
      </ThemedText>
      <ThemedText numberOfLines={1} style={styles.brand}>
        {brand}
      </ThemedText>
    </View>
  );
}

export function HeaderIconButton({
  icon,
  onPress,
  accessibilityLabel,
  variant = "tinted",
}: {
  icon: IconSymbolName;
  onPress: () => void;
  accessibilityLabel: string;
  variant?: "primary" | "tinted" | "plain";
}) {
  const isDark = useColorScheme() === "dark";
  const isPrimary = variant === "primary";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      style={({ pressed }) => [
        styles.iconButton,
        variant === "primary" && styles.iconButtonPrimary,
        variant === "tinted" && {
          backgroundColor: isDark
            ? "rgba(10,132,255,0.2)"
            : "rgba(0,122,255,0.1)",
        },
        pressed && styles.pressed,
      ]}
    >
      <IconSymbol
        name={icon}
        size={20}
        color={isPrimary ? "#FFFFFF" : appleBlue}
      />
    </Pressable>
  );
}

export function HeaderAvatarButton({
  imageUrl,
  initials,
  onPress,
  accessibilityLabel,
}: {
  imageUrl?: string;
  initials?: string;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      style={({ pressed }) => [styles.avatarButton, pressed && styles.pressed]}
    >
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.avatarImage} />
      ) : (
        <LinearGradient
          colors={["#007AFF", "#38BDF8"] as const}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatarFallback}
        >
          <ThemedText style={styles.avatarInitials}>
            {initials || "?"}
          </ThemedText>
        </LinearGradient>
      )}
    </Pressable>
  );
}

export function HeaderTextButton({
  label,
  onPress,
  variant = "plain",
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  variant?: "plain" | "primary";
  disabled?: boolean;
}) {
  const isPrimary = variant === "primary";
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [
        styles.textButton,
        isPrimary && styles.textButtonPrimary,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <ThemedText
        numberOfLines={1}
        style={[
          styles.textButtonLabel,
          { color: isPrimary ? "#FFFFFF" : appleBlue },
        ]}
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function HeaderActions({ children }: { children: React.ReactNode }) {
  return <View style={styles.actions}>{children}</View>;
}

const styles = StyleSheet.create({
  titleContainer: {
    justifyContent: "center",
    gap: 0,
  },
  title: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: "800",
  },
  brand: {
    color: appleBlue,
    fontSize: 10,
    lineHeight: 13,
    fontWeight: "800",
    letterSpacing: 0.9,
    textTransform: "uppercase",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  iconButtonPrimary: {
    backgroundColor: appleBlue,
  },
  avatarButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(0,122,255,0.22)",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarFallback: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    color: "#FFFFFF",
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "800",
  },
  textButton: {
    height: 34,
    paddingHorizontal: 8,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  textButtonPrimary: {
    backgroundColor: appleBlue,
    paddingHorizontal: 14,
  },
  textButtonLabel: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.72,
  },
  disabled: {
    opacity: 0.4,
  },
});

export default HeaderBrandTitle;
