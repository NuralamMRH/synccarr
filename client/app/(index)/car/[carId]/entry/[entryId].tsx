import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, View, useColorScheme } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { HeaderTextButton } from "@/components/AppHeader";
import CarEntryForm, {
  CarEntryFormHandle,
  CarEntryFormStep,
  CarEntryFormValues,
} from "@/components/CarEntryForm";
import { ConfirmDeleteModal } from "@/components/ConfirmDeleteModal";
import { ThemedText } from "@/components/ThemedText";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import Button from "@/components/ui/button";
import {
  expenseRed,
  incomeGreen,
  zincColors,
} from "@/constants/Colors";
import { getCarCategory } from "@/constants/CarCategories";
import {
  formatEntryDate,
  formatTk,
  formatWeekRange,
  toAmount,
} from "@/lib/carMath";
import {
  useCarEntryCell,
  useCarEntryCreatedByNickname,
  useDelCarEntryCallback,
} from "@/stores/CarStore";
import { useLanguage } from "@/i18n/LanguageContext";

export default function EntryScreen() {
  const { carId, entryId } = useLocalSearchParams() as {
    carId: string;
    entryId: string;
  };
  const router = useRouter();
  const { t, language } = useLanguage();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const formRef = useRef<CarEntryFormHandle>(null);
  const scrollRef = useRef<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [step, setStep] = useState<CarEntryFormStep>("category");
  const [deletePromptVisible, setDeletePromptVisible] = useState(false);

  const [category, setCategory] = useCarEntryCell(
    carId,
    entryId,
    "category"
  );
  const [amount, setAmount] = useCarEntryCell(carId, entryId, "amount");
  const [date, setDate] = useCarEntryCell(carId, entryId, "date");
  const [note, setNote] = useCarEntryCell(carId, entryId, "note");
  const [splitWeeks, setSplitWeeks] = useCarEntryCell(
    carId,
    entryId,
    "splitWeeks"
  );
  const [weekStart, setWeekStart] = useCarEntryCell(
    carId,
    entryId,
    "weekStart"
  );
  const [createdAt] = useCarEntryCell(carId, entryId, "createdAt");
  const [, setUpdatedAt] = useCarEntryCell(carId, entryId, "updatedAt");
  const createdBy = useCarEntryCreatedByNickname(carId, entryId);
  const deleteEntry = useDelCarEntryCallback(carId, entryId);

  const categoryInfo = getCarCategory(category);
  const isIncome = categoryInfo.direction === "income";
  const numericAmount = toAmount(amount);

  const handleStartEdit = useCallback(() => {
    setStep("category");
    setIsEditing(true);
  }, []);

  const handleHeaderSave = useCallback(() => {
    formRef.current?.submit();
  }, []);

  const handleStepChange = useCallback((nextStep: CarEntryFormStep) => {
    setStep(nextStep);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [isEditing]);

  const headerLeft = useCallback(
    () => (
      <HeaderTextButton
        label={t(isEditing ? "common.cancel" : "common.back")}
        onPress={() => {
          if (isEditing) {
            setIsEditing(false);
            setStep("category");
          } else {
            router.back();
          }
        }}
      />
    ),
    [isEditing, router, t]
  );

  const headerRight = useCallback(() => {
    if (!isEditing) {
      return (
        <HeaderTextButton
          label={t("common.edit")}
          onPress={handleStartEdit}
        />
      );
    }
    return step === "details" ? (
      <HeaderTextButton
        label={t("common.save")}
        variant="primary"
        onPress={handleHeaderSave}
      />
    ) : null;
  }, [handleHeaderSave, handleStartEdit, isEditing, step, t]);

  const screenOptions = useMemo(
    () => ({
      headerLargeTitle: false,
      headerTitle: t(
        isEditing ? "entry.edit.title" : "entry.details.title"
      ),
      headerLeft,
      headerRight,
    }),
    [headerLeft, headerRight, isEditing, t]
  );

  if (category === undefined) {
    return null;
  }

  const handleSubmit = (values: CarEntryFormValues) => {
    setCategory(values.category);
    setAmount(values.amount);
    setDate(values.date);
    setNote(values.note);
    setSplitWeeks(values.splitWeeks);
    setWeekStart(values.weekStart);
    setUpdatedAt(new Date().toISOString());
    setStep("category");
    setIsEditing(false);
  };

  const handleDelete = () => {
    setDeletePromptVisible(true);
  };

  const handleConfirmDelete = () => {
    setDeletePromptVisible(false);
    deleteEntry();
    router.back();
  };

  const cardStyle = {
    backgroundColor: isDark ? zincColors[900] : "white",
    borderColor: isDark ? zincColors[800] : zincColors[200],
  };

  if (!isEditing) {
    return (
      <>
        <Stack.Screen options={screenOptions} />
        <BodyScrollView
          ref={scrollRef}
          contentContainerStyle={styles.detailsContent}
        >
          <View style={[styles.summaryCard, cardStyle]}>
            <View
              style={[
                styles.emojiBadge,
                {
                  backgroundColor: isDark
                    ? zincColors[700]
                    : isIncome
                    ? "#E9F9EE"
                    : "#FDECEC",
                },
              ]}
            >
              <ThemedText style={styles.emoji}>
                {categoryInfo.emoji}
              </ThemedText>
            </View>
            <View style={styles.summaryText}>
              <ThemedText type="defaultSemiBold">
                {t(categoryInfo.labelKey)}
              </ThemedText>
              <ThemedText
                style={[
                  styles.direction,
                  { color: isIncome ? incomeGreen : expenseRed },
                ]}
              >
                {t(isIncome ? "common.income" : "common.expense")}
              </ThemedText>
            </View>
            <ThemedText
              type="title"
              style={[
                styles.amount,
                { color: isIncome ? incomeGreen : expenseRed },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {isIncome ? "+" : "−"}
              {formatTk(numericAmount, language)}
            </ThemedText>
          </View>

          <View style={[styles.detailsCard, cardStyle]}>
            <DetailRow
              label={t("entry.date")}
              value={formatEntryDate(date ?? "", language)}
            />
            {weekStart ? (
              <DetailRow
                label={t("entry.week")}
                value={formatWeekRange(weekStart, language)}
              />
            ) : null}
            {Number(splitWeeks) === 2 ? (
              <DetailRow
                label={t("entry.twoWeeks")}
                value={t("entry.twoWeeksBadge")}
              />
            ) : null}
            <DetailRow
              label={t("entry.note")}
              value={note?.trim() ? note : t("common.notSet")}
            />
          </View>

          <View style={[styles.detailsCard, cardStyle]}>
            <DetailRow
              label={t("entry.createdBy")}
              value={createdBy ?? t("common.unknownUser")}
            />
            {createdAt ? (
              <DetailRow
                label={t("entry.createdAt")}
                value={formatEntryDate(createdAt.slice(0, 10), language)}
              />
            ) : null}
          </View>

          <Button onPress={handleStartEdit}>
            {t("entry.edit.title")}
          </Button>
        </BodyScrollView>
        <ConfirmDeleteModal
          visible={deletePromptVisible}
          title={t("entry.deleteTitle")}
          message={t("entry.deleteMessage")}
          onCancel={() => setDeletePromptVisible(false)}
          onConfirm={handleConfirmDelete}
        />
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={screenOptions} />
      <BodyScrollView
        ref={scrollRef}
        contentContainerStyle={styles.formContent}
      >
        <CarEntryForm
          ref={formRef}
          onStepChange={handleStepChange}
          initialCategory={category}
          initialAmount={amount}
          initialDate={date}
          initialNote={note}
          initialSplitWeeks={splitWeeks}
          initialWeekStart={weekStart}
          submitLabel={t("common.save")}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
          createdBy={createdBy ?? t("common.unknownUser")}
          createdAt={createdAt}
        />
      </BodyScrollView>
      <ConfirmDeleteModal
        visible={deletePromptVisible}
        title={t("entry.deleteTitle")}
        message={t("entry.deleteMessage")}
        onCancel={() => setDeletePromptVisible(false)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <ThemedText style={styles.detailLabel}>{label}</ThemedText>
      <ThemedText type="defaultSemiBold" style={styles.detailValue}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  detailsContent: {
    padding: 16,
    paddingBottom: 100,
    gap: 16,
  },
  formContent: {
    padding: 16,
    paddingBottom: 100,
  },
  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  emojiBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 22,
  },
  summaryText: {
    flex: 1,
    gap: 2,
  },
  direction: {
    fontSize: 12,
    fontWeight: "600",
  },
  amount: {
    fontSize: 22,
    maxWidth: "45%",
  },
  detailsCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  detailLabel: {
    color: "gray",
    fontSize: 14,
  },
  detailValue: {
    flex: 1,
    textAlign: "right",
  },
});
