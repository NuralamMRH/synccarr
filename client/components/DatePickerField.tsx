import React, { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
  useColorScheme,
} from "react-native";
import { appleBlue, zincColors } from "@/constants/Colors";
import { useLanguage } from "@/i18n/LanguageContext";
import {
  daysInMonth,
  firstWeekdayOfMonth,
  formatEntryDate,
  formatMonth,
  formatWeekday,
  isValidDate,
  parseISODate,
  toISODate,
  todayISO,
} from "@/lib/carMath";
import { ThemedText } from "./ThemedText";

export default function DatePickerField({
  label,
  value,
  onChange,
}: {
  label?: string;
  value: string;
  onChange: (date: string) => void;
}) {
  const { t, language } = useLanguage();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [visible, setVisible] = useState(false);
  const [viewYear, setViewYear] = useState<number>(() => {
    const date = parseISODate(value) ?? new Date();
    return date.getFullYear();
  });
  const [viewMonth, setViewMonth] = useState<number>(() => {
    const date = parseISODate(value) ?? new Date();
    return date.getMonth();
  });

  const selectedDate = isValidDate(value) ? value : todayISO();
  const today = todayISO();

  const cardBackground = isDark ? zincColors[900] : "white";

  const openPicker = () => {
    const date = parseISODate(value) ?? new Date();
    setViewYear(date.getFullYear());
    setViewMonth(date.getMonth());
    setVisible(true);
  };

  const moveMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const cells = useMemo(() => {
    const leading = firstWeekdayOfMonth(viewYear, viewMonth);
    const total = daysInMonth(viewYear, viewMonth);
    const result: (number | null)[] = [];
    for (let i = 0; i < leading; i += 1) result.push(null);
    for (let day = 1; day <= total; day += 1) result.push(day);
    return result;
  }, [viewYear, viewMonth]);

  const monthKey = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;

  return (
    <View style={styles.field}>
      {label ? (
        <ThemedText type="defaultSemiBold">{label}</ThemedText>
      ) : null}
      <Pressable
        onPress={openPicker}
        style={[
          styles.input,
          {
            backgroundColor: isDark ? zincColors[900] : "white",
            borderColor: isDark ? zincColors[700] : zincColors[300],
          },
        ]}
      >
        <ThemedText style={styles.inputText}>
          {formatEntryDate(selectedDate, language)}
        </ThemedText>
        <ThemedText style={styles.calendarIcon}>📅</ThemedText>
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
            <View style={styles.header}>
              <Pressable
                onPress={() => moveMonth(-1)}
                style={styles.navButton}
                hitSlop={8}
              >
                <ThemedText style={styles.navText}>‹</ThemedText>
              </Pressable>
              <ThemedText type="defaultSemiBold" style={styles.monthTitle}>
                {formatMonth(monthKey, language)}
              </ThemedText>
              <Pressable
                onPress={() => moveMonth(1)}
                style={styles.navButton}
                hitSlop={8}
              >
                <ThemedText style={styles.navText}>›</ThemedText>
              </Pressable>
            </View>

            <View style={styles.weekRow}>
              {Array.from({ length: 7 }, (_, index) => (
                <View key={index} style={styles.weekdayCell}>
                  <ThemedText style={styles.weekdayText}>
                    {formatWeekday(index, language)}
                  </ThemedText>
                </View>
              ))}
            </View>

            <View style={styles.grid}>
              {cells.map((day, index) => {
                if (day === null) {
                  return <View key={`blank-${index}`} style={styles.dayCell} />;
                }
                const iso = toISODate(new Date(viewYear, viewMonth, day));
                const active = iso === selectedDate;
                const isToday = iso === today;
                return (
                  <Pressable
                    key={iso}
                    onPress={() => {
                      onChange(iso);
                      setVisible(false);
                    }}
                    style={styles.dayCell}
                  >
                    <View
                      style={[
                        styles.dayCircle,
                        active && { backgroundColor: appleBlue },
                        !active &&
                          isToday && {
                            borderWidth: 1,
                            borderColor: appleBlue,
                          },
                      ]}
                    >
                      <ThemedText
                        style={[
                          styles.dayText,
                          active && { color: "white", fontWeight: "700" },
                        ]}
                      >
                        {language === "bn"
                          ? String(day).replace(/\d/g, (digit) =>
                              "০১২৩৪৫৬৭৮৯"[Number(digit)]
                            )
                          : day}
                      </ThemedText>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.footer}>
              <Pressable
                onPress={() => {
                  setVisible(false);
                }}
                style={styles.footerButton}
              >
                <ThemedText style={styles.cancelText}>
                  {t("common.cancel")}
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={() => {
                  onChange(today);
                  setVisible(false);
                }}
                style={styles.footerButton}
              >
                <ThemedText style={[styles.todayText, { color: appleBlue }]}>
                  {t("common.today")}
                </ThemedText>
              </Pressable>
            </View>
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
    maxWidth: 360,
    borderRadius: 20,
    padding: 16,
    gap: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  navButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  navText: {
    fontSize: 26,
    lineHeight: 28,
    fontWeight: "600",
  },
  monthTitle: {
    fontSize: 16,
  },
  weekRow: {
    flexDirection: "row",
  },
  weekdayCell: {
    width: `${100 / 7}%`,
    alignItems: "center",
    paddingVertical: 4,
  },
  weekdayText: {
    fontSize: 12,
    color: "gray",
    fontWeight: "600",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    fontSize: 14,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 4,
  },
  footerButton: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  cancelText: {
    color: "gray",
    fontWeight: "600",
  },
  todayText: {
    fontWeight: "700",
  },
});
