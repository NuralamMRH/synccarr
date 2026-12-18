import React, { useMemo, useState } from "react";
import {
  Href,
  useGlobalSearchParams,
  useRouter,
} from "expo-router";
import { StyleSheet, View } from "react-native";
// Components
import { IconCircle } from "@/components/IconCircle";
import { ThemedText } from "@/components/ThemedText";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import Button from "@/components/ui/button";
import TextInput from "@/components/ui/text-input";
// Constants & Utils
import { backgroundColors, carEmojis } from "@/constants/Colors";
import { useJoinCarCallback } from "@/stores/CarsStore";
import { useLanguage } from "@/i18n/LanguageContext";

const isValidUUID = (id: string | null) => {
  if (!id) return false;
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
};

export default function NewCarScreen() {
  const params = useGlobalSearchParams();
  const { carId: carIdParam } = params as { carId: string | undefined };
  const { t } = useLanguage();

  const router = useRouter();
  const joinCarCallback = useJoinCarCallback();
  const [carId, setCarId] = useState<string | null>(carIdParam ?? null);
  const isValidCarId = useMemo(() => isValidUUID(carId), [carId]);

  const randomEmoji = useMemo(
    () => carEmojis[Math.floor(Math.random() * carEmojis.length)],
    []
  );

  const randomBackgroundColor = useMemo(
    () => backgroundColors[Math.floor(Math.random() * backgroundColors.length)],
    []
  );

  const handleDismissTo = (screen: Href) => {
    if (router.canDismiss()) {
      router.dismiss();
      setTimeout(() => {
        router.push(screen);
      }, 100);
    }
  };

  const handleJoinCar = () => {
    if (carId && isValidUUID(carId)) {
      joinCarCallback(carId);

      // dismissTo method is not working due to a bug in react-native-screens
      router.dismiss();
      setTimeout(() => {
        router.push({
          pathname: "/car/[carId]",
          params: { carId },
        } as any);
      }, 100);
    }
  };

  return (
    <BodyScrollView contentContainerStyle={styles.scrollViewContent}>
      <View style={styles.container}>
        <View style={styles.heroSection}>
          <IconCircle
            style={styles.iconCircle}
            size={60}
            emoji={randomEmoji}
            backgroundColor={randomBackgroundColor}
          />
          <ThemedText type="subtitle" style={styles.title}>
            {t("car.new.heroTitle")}
          </ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.subtitle}>
            {t("car.new.heroSubtitle")}
          </ThemedText>
        </View>

        <View style={styles.actionSection}>
          <Button
            onPress={() => handleDismissTo("/car/new/create" as Href)}
          >
            {t("car.new.create")}
          </Button>

          <View style={styles.divider}>
            <View style={styles.line} />
            <ThemedText type="default" style={styles.orText}>
              {t("car.new.orJoin")}
            </ThemedText>
            <View style={styles.line} />
          </View>

          <View style={styles.joinSection}>
            <TextInput
              placeholder={t("car.new.enterCode")}
              value={carId}
              onChangeText={setCarId}
              onSubmitEditing={(e) => {
                joinCarCallback(e.nativeEvent.text);
              }}
              containerStyle={{ marginBottom: 0 }}
              autoCapitalize="none"
            />
            <Button onPress={handleJoinCar} disabled={!isValidCarId}>
              {t("car.new.join")}
            </Button>
            <Button
              variant="ghost"
              onPress={() => handleDismissTo("/car/new/scan" as Href)}
            >
              {t("car.new.scan")}
            </Button>
          </View>
        </View>
      </View>
    </BodyScrollView>
  );
}

const styles = StyleSheet.create({
  scrollViewContent: {
    padding: 16,
    marginBottom: 100,
  },
  container: {
    gap: 32,
  },
  heroSection: {
    alignItems: "center",
    gap: 16,
    marginTop: 32,
  },
  iconCircle: {
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    color: "gray",
    paddingHorizontal: 24,
    lineHeight: 24,
  },
  actionSection: {
    gap: 24,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(150, 150, 150, 0.2)",
  },
  orText: {
    color: "gray",
  },
  joinSection: {
    gap: 16,
  },
});
