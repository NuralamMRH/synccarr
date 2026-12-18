import React, { useEffect, useMemo, useState } from "react";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import Button from "@/components/ui/button";
import TextInput from "@/components/ui/text-input";
import { ThemedText } from "@/components/ThemedText";
import { IconSymbol } from "@/components/ui/IconSymbol";
import {
  appleBlue,
  backgroundColors,
  carEmojis,
  zincColors,
} from "@/constants/Colors";
import { useCarCreation } from "@/context/CarCreationContext";
import { useAddCarCallback } from "@/stores/CarsStore";
import { useLanguage } from "@/i18n/LanguageContext";

export default function CreateCarScreen() {
  const { t } = useLanguage();
  const isDark = useColorScheme() === "dark";
  const [carName, setCarName] = useState("");
  const [carDescription, setCarDescription] = useState("");
  const { selectedEmoji, setSelectedEmoji, selectedColor, setSelectedColor } =
    useCarCreation();

  const router = useRouter();
  const addCar = useAddCarCallback();
  const canCreate = carName.trim().length > 0;

  useEffect(() => {
    setSelectedEmoji(carEmojis[Math.floor(Math.random() * carEmojis.length)]);
    setSelectedColor(
      backgroundColors[Math.floor(Math.random() * backgroundColors.length)]
    );

    // Cleanup function to reset context when unmounting
    return () => {
      setSelectedEmoji("🚗");
      setSelectedColor("#9CCAFF");
    };
  }, []);

  const handleCreateCar = () => {
    if (!canCreate) {
      return;
    }

    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    const carId = addCar(
      carName.trim(),
      carDescription.trim(),
      selectedEmoji,
      selectedColor
    );

    router.replace({
      pathname: "/car/[carId]",
      params: { carId },
    } as any);
  };

  const screenOptions = useMemo(
    () => ({
      headerLargeTitle: false,
      headerTitle: t("car.create.title"),
    }),
    [t]
  );

  const cardBackground = isDark ? zincColors[900] : "#FFFFFF";
  const cardBorder = isDark ? zincColors[700] : zincColors[200];
  const mutedColor = isDark ? zincColors[400] : zincColors[500];

  return (
    <>
      <Stack.Screen options={screenOptions} />
      <BodyScrollView
        contentContainerStyle={styles.scrollViewContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.previewCard,
            { backgroundColor: selectedColor },
          ]}
        >
          <View style={styles.previewSurface}>
            <View style={styles.previewHeader}>
              <View
                style={[
                  styles.previewBadge,
                  {
                    backgroundColor: isDark
                      ? "rgba(255,255,255,0.1)"
                      : "rgba(17,24,28,0.06)",
                  },
                ]}
              >
                <ThemedText style={styles.previewBadgeText}>
                  {t("car.create.preview")}
                </ThemedText>
              </View>
            </View>

            <View style={styles.previewBody}>
              <View
                style={[
                  styles.previewIcon,
                  {
                    backgroundColor: selectedColor,
                    borderColor: isDark
                      ? "rgba(255,255,255,0.16)"
                      : "rgba(255,255,255,0.85)",
                  },
                ]}
              >
                <Text style={styles.previewEmoji}>{selectedEmoji}</Text>
              </View>
              <ThemedText
                type="subtitle"
                style={styles.previewName}
                numberOfLines={1}
              >
                {carName.trim() || t("car.create.namePlaceholder")}
              </ThemedText>
              <ThemedText
                style={[
                  styles.previewDescription,
                  {
                    color: mutedColor,
                    opacity: carDescription.trim() ? 1 : 0.7,
                  },
                ]}
                numberOfLines={2}
              >
                {carDescription.trim() ||
                  t("car.create.descriptionPlaceholder")}
              </ThemedText>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText style={[styles.sectionLabel, { color: mutedColor }]}>
            {t("car.create.customize")}
          </ThemedText>
          <View style={styles.optionRow}>
            <Pressable
              onPress={() => router.push("/emoji-picker")}
              style={({ pressed }) => [
                styles.optionCard,
                {
                  backgroundColor: cardBackground,
                  borderColor: cardBorder,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <View style={styles.optionTop}>
                <View
                  style={[
                    styles.optionIcon,
                    {
                      backgroundColor: isDark
                        ? zincColors[800]
                        : zincColors[100],
                    },
                  ]}
                >
                  <Text style={styles.optionEmoji}>{selectedEmoji}</Text>
                </View>
                <IconSymbol
                  name="chevron.right"
                  size={16}
                  color={mutedColor}
                />
              </View>
              <View style={styles.optionText}>
                <ThemedText
                  type="defaultSemiBold"
                  style={styles.optionTitle}
                  numberOfLines={1}
                >
                  {t("car.create.icon")}
                </ThemedText>
                <ThemedText
                  style={[styles.optionHint, { color: mutedColor }]}
                  numberOfLines={1}
                >
                  {t("car.create.tapToChange")}
                </ThemedText>
              </View>
            </Pressable>

            <Pressable
              onPress={() => router.push("/color-picker")}
              style={({ pressed }) => [
                styles.optionCard,
                {
                  backgroundColor: cardBackground,
                  borderColor: cardBorder,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <View style={styles.optionTop}>
                <View
                  style={[
                    styles.optionIcon,
                    {
                      backgroundColor: selectedColor,
                      borderColor: isDark
                        ? "rgba(255,255,255,0.16)"
                        : "rgba(17,24,28,0.08)",
                      borderWidth: 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.colorSwatch,
                      {
                        backgroundColor: isDark
                          ? "rgba(255,255,255,0.24)"
                          : "rgba(255,255,255,0.7)",
                      },
                    ]}
                  />
                </View>
                <IconSymbol
                  name="chevron.right"
                  size={16}
                  color={mutedColor}
                />
              </View>
              <View style={styles.optionText}>
                <ThemedText
                  type="defaultSemiBold"
                  style={styles.optionTitle}
                  numberOfLines={1}
                >
                  {t("car.create.color")}
                </ThemedText>
                <ThemedText
                  style={[styles.optionHint, { color: mutedColor }]}
                  numberOfLines={1}
                >
                  {t("car.create.tapToChange")}
                </ThemedText>
              </View>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText style={[styles.sectionLabel, { color: mutedColor }]}>
            {t("car.create.details")}
          </ThemedText>
          <View
            style={[
              styles.formCard,
              { backgroundColor: cardBackground, borderColor: cardBorder },
            ]}
          >
            <TextInput
              label={t("car.create.name")}
              placeholder={t("car.create.namePlaceholder")}
              value={carName}
              onChangeText={setCarName}
              onSubmitEditing={handleCreateCar}
              returnKeyType="done"
              variant="filled"
              containerStyle={styles.field}
              autoFocus
              maxLength={40}
            />
            <TextInput
              label={t("car.create.description")}
              placeholder={t("car.create.descriptionPlaceholder")}
              value={carDescription}
              onChangeText={setCarDescription}
              variant="filled"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              containerStyle={styles.lastField}
              inputStyle={styles.descriptionInput}
              maxLength={160}
            />
          </View>
        </View>

        <View style={styles.footer}>
          <Button
            onPress={handleCreateCar}
            disabled={!canCreate}
            size="lg"
            style={styles.createButton}
            textStyle={styles.createButtonText}
          >
            {t("car.create.button")}
          </Button>
          {!canCreate && (
            <ThemedText style={[styles.footerHint, { color: mutedColor }]}>
              {t("car.create.nameRequired")}
            </ThemedText>
          )}
        </View>
      </BodyScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scrollViewContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
    gap: 24,
  },
  previewCard: {
    borderRadius: 26,
    padding: 8,
    shadowColor: "#000000",
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  previewSurface: {
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 18,
    gap: 14,
  },
  previewHeader: {
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  previewBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  previewBadgeText: {
    color: zincColors[700],
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  previewBody: {
    alignItems: "center",
    gap: 8,
  },
  previewIcon: {
    width: 88,
    height: 88,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  previewEmoji: {
    fontSize: 44,
    lineHeight: 54,
  },
  previewName: {
    color: zincColors[900],
    fontSize: 22,
    lineHeight: 28,
    textAlign: "center",
  },
  previewDescription: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  section: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginLeft: 4,
  },
  optionRow: {
    flexDirection: "row",
    gap: 12,
  },
  optionCard: {
    flex: 1,
    minWidth: 0,
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    gap: 14,
  },
  optionTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  optionIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  optionEmoji: {
    fontSize: 24,
    lineHeight: 30,
  },
  colorSwatch: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  optionText: {
    gap: 2,
  },
  optionTitle: {
    fontSize: 15,
    lineHeight: 20,
  },
  optionHint: {
    fontSize: 12,
    lineHeight: 16,
  },
  formCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
  },
  field: {
    marginBottom: 14,
  },
  lastField: {
    marginBottom: 0,
  },
  descriptionInput: {
    height: 92,
    paddingTop: 14,
  },
  footer: {
    gap: 10,
    paddingTop: 4,
  },
  createButton: {
    backgroundColor: appleBlue,
    borderRadius: 16,
    height: 56,
    shadowColor: appleBlue,
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  createButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
  footerHint: {
    textAlign: "center",
    fontSize: 13,
    lineHeight: 18,
  },
});
