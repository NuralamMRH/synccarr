import { useLocalSearchParams } from "expo-router";
import { Share, StyleSheet, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { ThemedText } from "@/components/ThemedText";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import Button from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageContext";

export default function ShareCarScreen() {
  const { carId } = useLocalSearchParams() as { carId: string };
  const { t } = useLanguage();

  const handleShareCarCode = async () => {
    const shareMessage = t("share.message", { code: carId });

    try {
      await Share.share({ message: shareMessage });
    } catch (error) {
      console.error("Error sharing car code:", error);
    }
  };

  return (
    <BodyScrollView contentContainerStyle={styles.container}>
      <View style={styles.heroSection}>
        <ThemedText type="subtitle" style={styles.title}>
          {t("share.title")}
        </ThemedText>
        <ThemedText type="defaultSemiBold" style={styles.subtitle}>
          {t("share.subtitle")}
        </ThemedText>
      </View>

      <View style={styles.qrSection}>
        <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
          {t("share.scanTitle")}
        </ThemedText>
        <View style={styles.qrContainer}>
          <QRCode
            size={220}
            value={`synccarr://car/new?carId=${carId}`}
          />
        </View>
      </View>

      <View style={styles.divider}>
        <View style={styles.line} />
        <ThemedText type="default" style={styles.orText}>
          {t("share.or")}
        </ThemedText>
        <View style={styles.line} />
      </View>

      <Button
        onPress={handleShareCarCode}
        variant="ghost"
        style={styles.shareButton}
      >
        {t("share.button")}
      </Button>

      <ThemedText style={styles.disclaimer}>
        {t("share.disclaimer")}
      </ThemedText>
    </BodyScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingBottom: 100,
    alignItems: "center",
  },
  heroSection: {
    alignItems: "center",
    marginBottom: 32,
    gap: 8,
  },
  title: {
    fontSize: 28,
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    color: "gray",
    paddingHorizontal: 16,
  },
  qrSection: {
    alignItems: "center",
    gap: 16,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
  },
  qrContainer: {
    padding: 24,
    backgroundColor: "white",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    gap: 16,
    marginBottom: 24,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(150, 150, 150, 0.2)",
  },
  orText: {
    color: "gray",
  },
  shareButton: {
    minWidth: 200,
  },
  disclaimer: {
    textAlign: "center",
    fontSize: 14,
    color: "gray",
    marginTop: 24,
    maxWidth: "90%",
  },
});
