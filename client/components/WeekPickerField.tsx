import React, { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useColorScheme,
} from "react-native";
import { appleBlue, zincColors } from "@/constants/Colors";
import { useLanguage } from "@/i18n/LanguageContext";
import {
  addDaysISO,
  formatWeekRange,
  getWeekStartISO,
  todayISO,
} from "@/lib/carMath";
import { ThemedText } from "./ThemedText";

export default function WeekPickerField({
  label,
  value,
  onChange,
  weeksBack = 12,
}: {
  label?: string;
  value: string;
  onChange: (weekStart: string) => void;
  weeksBack?: number;
}) {
  const { t, language } = useLanguage();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [visible, setVisible] = useState(false);

  const options = useMemo(() => {
    const current = getWeekStartISO(todayISO());
    const result: string[] = [];
    for (let index = 0; index < weeksBack; index += 1) {
      result.push(addDaysISO(current, -7 * index));
    }
    return result;
  }, [weeksBack]);

  const autoLabel = t("entry.weekAuto");
  const displayValue = value
    ? formatWeekRange(value, language)
    : autoLabel;

  const cardBackground = isDark ? zincColors[900] : "white";
  const rowBorder = isDark ? zincColors[800] : zincColors[200];

  return (
    <View style={styles.field}>
      {label ? (
        <ThemedText type="defaultSemiBold">{label}</ThemedText>
      ) : null}
      <Pressable
        onPress={() => setVisible(true)}
        style={[
          styles.input,
          {
            backgroundColor: isDark ? zincColors[900] : "white",
            borderColor: isDark ? zincColors[700] : zincColors[300],
          },
        ]}
      >
        <ThemedText style={styles.inputText}>{displayValue}</ThemedText>
        <ThemedText style={styles.calendarIcon}>🗓️</ThemedText>
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          style={styles.backdrop}
          onPress={() => setVisible(false)}
        >
          <Pressable
            onPress={(event) => event.stopPropagation()}
            style={[styles.modalCard, { backgroundColor: cardBackground }]}
          >
            <ThemedText type="defaultSemiBold" style={styles.modalTitle}>
              {t("entry.weekPickerTitle")}
            </ThemedText>
            <ThemedText style={styles.modalHint}>
              {t("entry.weekHint")}
            </ThemedText>

            <ScrollView style={styles.options} showsVerticalScrollIndicator={false}>
              <Pressable
                onPress={() => {
                  onChange("");
                  setVisible(false);
                }}
                style={[
                  styles.option,
                  {
                    borderColor: rowBorder,
                    backgroundColor: !value
                      ? isDark
                        ? zincColors[800]
                        : "#EAF3FF"
                      : "transparent",
                  },
                ]}
              >
                <View style={styles.optionText}>
                  <ThemedText type="defaultSemiBold">{autoLabel}</ThemedText>
                  <ThemedText style={styles.optionHint}>
                    {t("entry.weekAutoHint")}
                  </ThemedText>
                </View>
                {!value ? (
                  <ThemedText style={[styles.check, { color: appleBlue }]}>
                    ✓
                  </ThemedText>
                ) : null}
              </Pressable>

              {options.map((weekStart) => {
                const active = value === weekStart;
                return (
                  <Pressable
                    key={weekStart}
                    onPress={() => {
                      onChange(weekStart);
                      setVisible(false);
                    }}
                    style={[
                      styles.option,
                      {
                        borderColor: rowBorder,
                        backgroundColor: active
                          ? isDark
                            ? zincColors[800]
                            : "#EAF3FF"
                          : "transparent",
                      },
                    ]}
                  >
                    <ThemedText
                      type={active ? "defaultSemiBold" : "default"}
                      style={styles.optionLabel}
                    >
                      {formatWeekRange(weekStart, language)}
                    </ThemedText>
                    {active ? (
                      <ThemedText style={[styles.check, { color: appleBlue }]}>
                        ✓
                      </ThemedText>
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>

            <Pressable
              onPress={() => setVisible(false)}
              style={styles.closeButton}
            >
              <ThemedText style={[styles.closeText, { color: appleBlue }]}>
                {t("common.cancel")}
              </ThemedText>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  inputText: {
    fontSize: 16,
  },
  calendarIcon: {
    fontSize: 18,
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 20,
    padding: 16,
    gap: 10,
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 17,
  },
  modalHint: {
    fontSize: 12,
    color: "gray",
    lineHeight: 16,
  },
  options: {
    marginTop: 4,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 8,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionLabel: {
    fontSize: 15,
  },
  optionHint: {
    fontSize: 12,
    color: "gray",
  },
  check: {
    fontSize: 16,
    fontWeight: "700",
  },
  closeButton: {
    alignSelf: "flex-end",
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  closeText: {
    fontWeight: "700",
  },
});
