import React from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  View,
  useColorScheme,
} from "react-native";
import { appleRed, zincColors } from "@/constants/Colors";
import { useLanguage } from "@/i18n/LanguageContext";
import { ThemedText } from "./ThemedText";
import { IconSymbol } from "./ui/IconSymbol";

interface ConfirmDeleteModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
  loading?: boolean;
}

export function ConfirmDeleteModal({
  visible,
  title,
  message,
  confirmLabel,
  onCancel,
  onConfirm,
  loading = false,
}: ConfirmDeleteModalProps) {
  const { t } = useLanguage();
  const isDark = useColorScheme() === "dark";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (!loading) onCancel();
      }}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onCancel}
          disabled={loading}
          accessibilityLabel={t("common.cancel")}
        />
        <View
          accessibilityViewIsModal
          style={[
            styles.dialog,
            {
              backgroundColor: isDark ? zincColors[900] : "#FFFFFF",
              borderColor: isDark ? zincColors[800] : zincColors[200],
            },
          ]}
        >
          <View
            style={[
              styles.iconWrap,
              {
                backgroundColor: isDark
                  ? "rgba(255,59,48,0.16)"
                  : "rgba(255,59,48,0.1)",
              },
            ]}
          >
            <IconSymbol name="trash" size={26} color={appleRed} />
          </View>
          <ThemedText style={styles.title}>{title}</ThemedText>
          <ThemedText
            style={[
              styles.message,
              { color: isDark ? zincColors[400] : zincColors[500] },
            ]}
          >
            {message}
          </ThemedText>
          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              disabled={loading}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                {
                  backgroundColor: isDark ? zincColors[800] : zincColors[100],
                },
                pressed && styles.pressed,
                loading && styles.disabled,
              ]}
            >
              <ThemedText
                style={[
                  styles.buttonLabel,
                  { color: isDark ? zincColors[200] : zincColors[700] },
                ]}
              >
                {t("common.cancel")}
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              disabled={loading}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                styles.deleteButton,
                pressed && styles.pressed,
                loading && styles.disabled,
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <ThemedText style={[styles.buttonLabel, styles.deleteLabel]}>
                  {confirmLabel ?? t("common.delete")}
                </ThemedText>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  dialog: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    gap: 8,
    shadowColor: "#000000",
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "800",
    textAlign: "center",
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 8,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  button: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  deleteButton: {
    backgroundColor: appleRed,
  },
  buttonLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
  },
  deleteLabel: {
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.5,
  },
});

export default ConfirmDeleteModal;
