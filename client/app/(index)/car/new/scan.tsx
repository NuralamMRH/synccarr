import { useRef, useState } from "react";
import {
  BarcodeScanningResult,
  CameraView,
  useCameraPermissions,
} from "expo-camera";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import Button from "@/components/ui/button";
import { useJoinCarCallback } from "@/stores/CarsStore";
import { useLanguage } from "@/i18n/LanguageContext";

export default function ScanQRCode() {
  const [permission, requestPermission] = useCameraPermissions();
  const joinCarCallback = useJoinCarCallback();
  const router = useRouter();
  const { t } = useLanguage();

  const [qrCodeDetected, setQrCodeDetected] = useState<string>("");
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <ThemedText style={styles.message}>
          {t("scan.permission")}
        </ThemedText>
        <Button onPress={requestPermission} variant="ghost">
          {t("scan.grant")}
        </Button>
      </View>
    );
  }

  const handleConfirmJoinCar = () => {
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
      const carId = carIdMatch[1];
      setQrCodeDetected(carId);

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        setQrCodeDetected("");
      }, 1000);
    }
  };

  return (
    <CameraView
      style={styles.camera}
      facing="back"
      barcodeScannerSettings={{
        barcodeTypes: ["qr"],
      }}
      onBarcodeScanned={handleBarcodeScanned}
    >
      <View style={styles.contentContainer}>
        {qrCodeDetected ? (
          <View style={styles.detectedContainer}>
            <ThemedText style={styles.detectedText} type="title">
              {t("scan.detected")}
            </ThemedText>
            <Button onPress={handleConfirmJoinCar} variant="ghost">
              {t("scan.join")}
            </Button>
          </View>
        ) : (
          <ThemedText style={styles.instructionText} type="defaultSemiBold">
            {t("scan.instruction")}
          </ThemedText>
        )}
      </View>
    </CameraView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
  },
  camera: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  detectedContainer: {
    backgroundColor: "black",
    borderRadius: 10,
    padding: 30,
  },

  message: {
    textAlign: "center",
    paddingBottom: 10,
  },
  detectedText: {
    color: "white",
    marginBottom: 16,
  },
  instructionText: {
    color: "white",
  },
});
