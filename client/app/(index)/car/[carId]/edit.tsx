import React, { useEffect } from "react";
import * as Haptics from "expo-haptics";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import Button from "@/components/ui/button";
import TextInput from "@/components/ui/text-input";
import { useCarCreation } from "@/context/CarCreationContext";
import { useCarValue } from "@/stores/CarStore";
import { useLanguage } from "@/i18n/LanguageContext";

export default function CarEditScreen() {
  const router = useRouter();
  const { carId } = useLocalSearchParams() as { carId: string };
  const { t } = useLanguage();

  // Car values
  const [name, setName] = useCarValue(carId, "name");
  const [description, setDescription] = useCarValue(carId, "description");
  const [emoji, setEmoji] = useCarValue(carId, "emoji");
  const [color, setColor] = useCarValue(carId, "color");

  // Car creation context
  const { selectedEmoji, selectedColor, setSelectedColor, setSelectedEmoji } =
    useCarCreation();

  // Initialize context with current values
  useEffect(() => {
    if (emoji === undefined) return;
    setSelectedEmoji(emoji || "🚗");
    setSelectedColor(color || "#9CCAFF");
    return () => {
      setSelectedEmoji("🚗");
      setSelectedColor("#9CCAFF");
    };
  }, [carId, emoji, color]);

  // Update car when context changes
  useEffect(() => {
    if (emoji !== undefined && selectedEmoji && selectedEmoji !== emoji) {
      setEmoji(selectedEmoji);
    }
    if (color !== undefined && selectedColor && selectedColor !== color) {
      setColor(selectedColor);
    }
  }, [selectedEmoji, selectedColor]);

  const handleEmojiPress = () => {
    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push("/emoji-picker");
  };

  const handleColorPress = () => {
    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push("/color-picker");
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: t("car.detail.edit"),
          headerLeft: () => (
            <Button variant="ghost" onPress={router.back}>
              {t("common.cancel")}
            </Button>
          ),
        }}
      />
      <BodyScrollView contentContainerStyle={styles.scrollViewContent}>
        <View style={styles.inputContainer}>
          <TextInput
            label={t("car.create.name")}
            placeholder={t("car.create.namePlaceholder")}
            value={name}
            onChangeText={setName}
            returnKeyType="done"
            containerStyle={styles.titleInputContainer}
          />
          <Pressable
            onPress={handleEmojiPress}
            style={[styles.emojiButton, { borderColor: color }]}
          >
            <View style={styles.emojiContainer}>
              <Text>{emoji || "🚗"}</Text>
            </View>
          </Pressable>
          <Pressable
            onPress={handleColorPress}
            style={[styles.colorButton, { borderColor: color }]}
          >
            <View style={styles.colorContainer}>
              <View style={[styles.colorPreview, { backgroundColor: color }]} />
            </View>
          </Pressable>
        </View>
        <TextInput
          label={t("car.create.description")}
          placeholder={t("car.create.descriptionPlaceholder")}
          textAlignVertical="top"
          value={description}
          multiline
          numberOfLines={4}
          onChangeText={setDescription}
        />
      </BodyScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scrollViewContent: {
    padding: 16,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  titleInputContainer: {
    flexGrow: 1,
    flexShrink: 1,
  },
  emojiButton: {
    padding: 1,
    borderWidth: 3,
    borderRadius: 100,
    marginTop: 16,
  },
  emojiContainer: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  colorButton: {
    marginTop: 16,
    padding: 1,
    borderWidth: 3,
    borderRadius: 100,
  },
  colorContainer: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  colorPreview: {
    width: 24,
    height: 24,
    borderRadius: 100,
  },
});
