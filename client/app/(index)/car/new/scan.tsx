import { useEffect, useState } from "react";
import * as Haptics from "expo-haptics";
import {
  BarcodeScanningResult,
  CameraView,
  useCameraPermissions,
} from "expo-camera";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  StyleSheet,
  View,
  useColorScheme,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import Button from "@/components/ui/button";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { appleBlue, appleGreen, zincColors } from "@/constants/Colors";
import { useJoinCarCallback } from "@/stores/CarsStore";
import { useLanguage } from "@/i18n/LanguageContext";

const SCAN_FRAME_SIZE = 264;

export default function ScanQRCode() {
  const [permission, requestPermission] = useCameraPermissions();
  const joinCarCallback = useJoinCarCallback();
  const router = useRouter();
  const { t } = useLanguage();
  const isDark = useColorScheme() === "dark";

  const [qrCodeDetected, setQrCodeDetected] = useState<string>("");
  const scanProgress = useSharedValue(0);

  useEffect(() => {
    scanProgress.value = withRepeat(
      withTiming(1, {
        duration: 1700,
        easing: Easing.inOut(Easing.quad),
      }),
      -1,
      true
    );
  }, [scanProgress]);

  const scanLineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanProgress.value * (SCAN_FRAME_SIZE - 28) }],
  }));

  if (!permission) {
    return (
      <View
        style={[
          styles.permissionContainer,
          { backgroundColor: isDark ? zincColors[950] : "#FFFFFF" },
        ]}
      >
        <ActivityIndicator color={appleBlue} />
      </View>
    );
  }

  const cardBackground = isDark ? zincColors[900] : "#FFFFFF";
  const cardBorder = isDark ? zincColors[700] : zincColors[200];
  const mutedColor = isDark ? zincColors[400] : zincColors[500];

  if (!permission.granted) {
    return (
      <View
        style={[
          styles.permissionContainer,
          { backgroundColor: isDark ? zincColors[950] : "#FFFFFF" },
        ]}
      >
        <View
          style={[
            styles.permissionCard,
            { backgroundColor: cardBackground, borderColor: cardBorder },
          ]}
        >
          <View
            style={[
              styles.permissionIcon,
              {
                backgroundColor: isDark
                  ? "rgba(0,122,255,0.18)"
                  : "rgba(0,122,255,0.1)",
              },
            ]}
          >
            <IconSymbol
              name="qrcode.viewfinder"
              size={34}
              color={appleBlue}
            />
          </View>
          <ThemedText type="subtitle" style={styles.permissionTitle}>
            {t("scan.permissionTitle")}
          </ThemedText>
          <ThemedText
            style={[styles.permissionMessage, { color: mutedColor }]}
          >
            {t("scan.permission")}
          </ThemedText>
          <Button
            onPress={requestPermission}
            style={styles.primaryButton}
            textStyle={styles.primaryButtonText}
          >
            {t("scan.grant")}
          </Button>
        </View>
      </View>
    );
  }

  const handleConfirmJoinCar = () => {
    if (!qrCodeDetected) {
      return;
    }

    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    joinCarCallback(qrCodeDetected);
    if (router.canDismiss()) {
      router.dismiss();
    }
    router.push({
      pathname: "/car/[carId]",
      params: { carId: qrCodeDetected },
    } as any);
  };

  const handleBarcodeScanned = (
    barcodeScanningResult: BarcodeScanningResult
  ) => {
    const qrCodeUrl = barcodeScanningResult.data;

    // Extract carId from QR code URL
    const carIdMatch = qrCodeUrl.match(/carId=([^&]+)/);
    if (carIdMatch) {
      setQrCodeDetected(carIdMatch[1]);
      if (process.env.EXPO_OS === "ios") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }
  };

  const handleScanAgain = () => {
    setQrCodeDetected("");
  };

  return (
    <View style={styles.cameraContainer}>
      <CameraView
        style={styles.camera}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
        onBarcodeScanned={
          qrCodeDetected ? undefined : handleBarcodeScanned
        }
      />

      <View style={styles.overlay} pointerEvents="box-none">
        <View style={styles.topArea} pointerEvents="none">
          <View style={styles.instructionCard}>
            <View style={styles.instructionIcon}>
              <IconSymbol
                name="qrcode.viewfinder"
                size={20}
                color="#FFFFFF"
              />
            </View>
            <ThemedText style={styles.instructionText}>
              {t("scan.instruction")}
            </ThemedText>
          </View>
        </View>

        <View style={styles.scanRow} pointerEvents="none">
          <View style={styles.sideShade} />
          <View style={styles.scanFrame}>
            <View style={[styles.corner, styles.cornerTopLeft]} />
            <View style={[styles.corner, styles.cornerTopRight]} />
            <View style={[styles.corner, styles.cornerBottomLeft]} />
            <View style={[styles.corner, styles.cornerBottomRight]} />
            {!qrCodeDetected && (
              <Animated.View style={[styles.scanLine, scanLineStyle]} />
            )}
          </View>
          <View style={styles.sideShade} />
        </View>

        <View style={styles.bottomArea} pointerEvents="none" />
      </View>

      {qrCodeDetected ? (
        <View style={styles.detectedOverlay}>
          <View
            style={[
              styles.detectedCard,
              { backgroundColor: cardBackground, borderColor: cardBorder },
            ]}
          >
            <View
              style={[
                styles.successIcon,
                {
                  backgroundColor: isDark
                    ? "rgba(52,199,89,0.18)"
                    : "rgba(52,199,89,0.12)",
                },
              ]}
            >
              <IconSymbol
                name="checkmark.circle.fill"
                size={36}
                color={appleGreen}
              />
            </View>
            <ThemedText type="subtitle" style={styles.detectedTitle}>
              {t("scan.detected")}
            </ThemedText>
            <ThemedText style={[styles.detectedHint, { color: mutedColor }]}>
              {t("scan.detectedHint")}
            </ThemedText>
            <View
              style={[
                styles.codeBox,
                {
                  backgroundColor: isDark ? zincColors[800] : zincColors[100],
                },
              ]}
            >
              <ThemedText style={[styles.codeLabel, { color: mutedColor }]}>
                {t("scan.carCode")}
              </ThemedText>
              <ThemedText
                style={styles.codeValue}
                numberOfLines={1}
                ellipsizeMode="middle"
              >
                {qrCodeDetected}
              </ThemedText>
            </View>
            <Button
              onPress={handleConfirmJoinCar}
              style={styles.primaryButton}
              textStyle={styles.primaryButtonText}
            >
              {t("scan.join")}
            </Button>
            <Button
              onPress={handleScanAgain}
              variant="ghost"
              style={styles.secondaryButton}
              textStyle={styles.secondaryButtonText}
            >
              {t("scan.again")}
            </Button>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  permissionCard: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 14,
  },
  permissionIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  permissionTitle: {
    textAlign: "center",
    fontSize: 20,
    lineHeight: 26,
  },
  permissionMessage: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  primaryButton: {
    backgroundColor: appleBlue,
    borderRadius: 14,
    height: 50,
    width: "100%",
    marginTop: 4,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    height: 44,
    width: "100%",
  },
  secondaryButtonText: {
    color: appleBlue,
    fontSize: 15,
    fontWeight: "600",
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: "#000000",
  },
  camera: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  topArea: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingTop: 20,
    paddingHorizontal: 20,
  },
  instructionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(17,24,28,0.72)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  instructionIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  instructionText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
  },
  scanRow: {
    height: SCAN_FRAME_SIZE,
    flexDirection: "row",
  },
  sideShade: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  bottomArea: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  scanFrame: {
    width: SCAN_FRAME_SIZE,
    height: SCAN_FRAME_SIZE,
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  corner: {
    position: "absolute",
    width: 38,
    height: 38,
    borderColor: "#FFFFFF",
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 18,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 18,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 18,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 18,
  },
  scanLine: {
    position: "absolute",
    top: 14,
    left: 14,
    right: 14,
    height: 2,
    borderRadius: 1,
    backgroundColor: "#60A5FA",
    shadowColor: "#60A5FA",
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  detectedOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(0,0,0,0.66)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  detectedCard: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 24,
    borderWidth: 1,
    padding: 22,
    alignItems: "center",
    gap: 10,
    shadowColor: "#000000",
    shadowOpacity: 0.24,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  successIcon: {
    width: 68,
    height: 68,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  detectedTitle: {
    textAlign: "center",
    fontSize: 20,
    lineHeight: 26,
  },
  detectedHint: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  codeBox: {
    width: "100%",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 2,
    marginBottom: 6,
  },
  codeLabel: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  codeValue: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },
});
