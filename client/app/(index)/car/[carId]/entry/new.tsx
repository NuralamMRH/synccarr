import React, { useCallback, useMemo, useRef, useState } from "react";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { HeaderTextButton } from "@/components/AppHeader";
import CarEntryForm, {
  CarEntryFormHandle,
  CarEntryFormStep,
  CarEntryFormValues,
} from "@/components/CarEntryForm";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import { useAddCarEntryCallback } from "@/stores/CarStore";
import { useLanguage } from "@/i18n/LanguageContext";

export default function NewEntryScreen() {
  const { carId } = useLocalSearchParams() as { carId: string };
  const router = useRouter();
  const { t } = useLanguage();
  const addEntry = useAddCarEntryCallback(carId);
  const formRef = useRef<CarEntryFormHandle>(null);
  const scrollRef = useRef<any>(null);
  const [step, setStep] = useState<CarEntryFormStep>("category");

  const handleSubmit = (values: CarEntryFormValues) => {
    addEntry(
      values.category,
      values.amount,
      values.date,
      values.note,
      values.splitWeeks,
      values.weekStart
    );
    router.back();
  };

  const handleStepChange = useCallback((nextStep: CarEntryFormStep) => {
    setStep(nextStep);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, []);

  const handleHeaderSave = useCallback(() => {
    formRef.current?.submit();
  }, []);

  const headerLeft = useCallback(
    () => (
      <HeaderTextButton
        label={t("common.cancel")}
        onPress={() => router.back()}
      />
    ),
    [router, t]
  );

  const headerRight = useCallback(
    () =>
      step === "details" ? (
        <HeaderTextButton
          label={t("common.save")}
          variant="primary"
          onPress={handleHeaderSave}
        />
      ) : null,
    [handleHeaderSave, step, t]
  );

  const screenOptions = useMemo(
    () => ({
      headerLargeTitle: false,
      headerTitle: t("entry.new.title"),
      headerLeft,
      headerRight,
    }),
    [t, headerLeft, headerRight]
  );

  return (
    <>
      <Stack.Screen options={screenOptions} />
      <BodyScrollView
        ref={scrollRef}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 100,
        }}
      >
        <CarEntryForm
          ref={formRef}
          onStepChange={handleStepChange}
          submitLabel={t("entry.save")}
          onSubmit={handleSubmit}
        />
      </BodyScrollView>
    </>
  );
}
