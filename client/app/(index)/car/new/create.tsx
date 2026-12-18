import React, { useEffect, useMemo, useState } from "react";
import { Link, Stack, useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import Button from "@/components/ui/button";
import TextInput from "@/components/ui/text-input";
import {
  appleBlue,
  backgroundColors,
  carEmojis,
} from "@/constants/Colors";
import { useCarCreation } from "@/context/CarCreationContext";
import { useAddCarCallback } from "@/stores/CarsStore";
import { useLanguage } from "@/i18n/LanguageContext";

export default function CreateCarScreen() {
  const { t } = useLanguage();
  const [carName, setCarName] = useState("");
  const [carDescription, setCarDescription] = useState("");
  const { selectedEmoji, setSelectedEmoji, selectedColor, setSelectedColor } =
    useCarCreation();

  const router = useRouter();
  const addCar = useAddCarCallback();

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
    if (!carName) {
      return;
    }

    const carId = addCar(
      carName,
      carDescription,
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

  return (
    <>
      <Stack.Screen options={screenOptions} />
      <BodyScrollView contentContainerStyle={styles.scrollViewContent}>
        <View style={styles.inputContainer}>
          <TextInput
            placeholder={t("car.create.namePlaceholder")}
            value={carName}
            onChangeText={setCarName}
            onSubmitEditing={handleCreateCar}
            returnKeyType="done"
            variant="ghost"
            size="lg"
            autoFocus
            inputStyle={styles.titleInput}
            containerStyle={styles.titleInputContainer}
          />
          <Link
            href={{ pathname: "/emoji-picker" }}
            style={[styles.emojiButton, { borderColor: selectedColor }]}
          >
            <View style={styles.emojiContainer}>
              <Text>{selectedEmoji}</Text>
            </View>
          </Link>
          <Link
            href={{ pathname: "/color-picker" }}
            style={[styles.colorButton, { borderColor: selectedColor }]}
          >
            <View style={styles.colorContainer}>
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 100,
                  backgroundColor: selectedColor,
                }}
              />
            </View>
          </Link>
        </View>
        <TextInput
          placeholder={t("car.create.descriptionPlaceholder")}
          value={carDescription}
          onChangeText={setCarDescription}
          onSubmitEditing={handleCreateCar}
          returnKeyType="done"
          variant="ghost"
          inputStyle={styles.descriptionInput}
        />
        <Button
          onPress={handleCreateCar}
          disabled={!carName}
          variant="ghost"
          textStyle={styles.createButtonText}
        >
          {t("car.create.button")}
        </Button>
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
  titleInput: {
    fontWeight: "600",
    fontSize: 28,
    padding: 0,
  },
  titleInputContainer: {
    flexGrow: 1,
    flexShrink: 1,
    maxWidth: "auto",
    marginBottom: 0,
  },
  emojiButton: {
    padding: 1,
    borderWidth: 3,
    borderRadius: 100,
  },
  emojiContainer: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  descriptionInput: {
    padding: 0,
  },
  createButtonText: {
    color: appleBlue,
    fontWeight: "normal",
  },
  colorButton: {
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
});
