import React from "react";
import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, View } from "react-native";
import { useLanguage } from "@/i18n/LanguageContext";
import { Language } from "@/i18n/types";
import { useColorScheme } from "@/hooks/useColorScheme";
import { appleBlue, zincColors } from "@/constants/Colors";
import { ThemedText } from "./ThemedText";
import { ThemedView } from "./ThemedView";

const LANGUAGES: {
  id: Language;
  labelKey: "common.english" | "common.bangla";
  descriptionKey:
    | "language.englishDescription"
    | "language.banglaDescription";
  badge: string;
}[] = [
  {
    id: "en",
    labelKey: "common.english",
    descriptionKey: "language.englishDescription",
    badge: "EN",
  },
  {
    id: "bn",
    labelKey: "common.bangla",
    descriptionKey: "language.banglaDescription",
    badge: "বাং",
  },
];

export default function LanguageSelectScreen() {
  const { setLanguage, t } = useLanguage();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const handleSelect = (language: Language) => {
    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setLanguage(language);
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.hero}>
        <View
          style={[
            styles.carBadge,
            { backgroundColor: isDark ? zincColors[800] : zincColors[100] },
          ]}
        >
          <ThemedText style={styles.carEmoji}>🚗</ThemedText>
        </View>
        <ThemedText type="title" style={styles.appName}>
          {t("common.appName")}
        </ThemedText>
        <ThemedText type="subtitle" style={styles.title}>
          {t("language.title")}
        </ThemedText>
        <ThemedText style={styles.subtitle}>{t("language.subtitle")}</ThemedText>
      </View>

      <View style={styles.options}>
        {LANGUAGES.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => handleSelect(item.id)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: isDark ? zincColors[900] : "white",
                borderColor: isDark ? zincColors[700] : zincColors[200],
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <View style={[styles.badge, { backgroundColor: appleBlue }]}>
              <ThemedText style={styles.badgeText}>{item.badge}</ThemedText>
            </View>
            <View style={styles.optionText}>
              <ThemedText type="defaultSemiBold" style={styles.optionLabel}>
                {t(item.labelKey)}
              </ThemedText>
              <ThemedText style={styles.optionDescription}>
                {t(item.descriptionKey)}
              </ThemedText>
            </View>
            <ThemedText style={styles.chevron}>›</ThemedText>
          </Pressable>
        ))}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
    gap: 40,
  },
  hero: {
    alignItems: "center",
    gap: 12,
  },
  carBadge: {
    width: 88,
    height: 88,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  carEmoji: {
    fontSize: 44,
  },
  appName: {
    fontSize: 34,
    textAlign: "center",
  },
  title: {
    textAlign: "center",
    fontSize: 22,
  },
  subtitle: {
    textAlign: "center",
    color: "gray",
    lineHeight: 22,
    paddingHorizontal: 8,
  },
  options: {
    gap: 12,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "white",
    fontWeight: "700",
    fontSize: 16,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionLabel: {
    fontSize: 18,
  },
  optionDescription: {
    color: "gray",
    fontSize: 14,
  },
  chevron: {
    fontSize: 28,
    color: "gray",
  },
});
