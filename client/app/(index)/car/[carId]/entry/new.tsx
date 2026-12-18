import React from "react";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import CarEntryForm, {
  CarEntryFormValues,
} from "@/components/CarEntryForm";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import Button from "@/components/ui/button";
import { useAddCarEntryCallback } from "@/stores/CarStore";
import { useLanguage } from "@/i18n/LanguageContext";

export default function NewEntryScreen() {
  const { carId } = useLocalSearchParams() as { carId: string };
  const router = useRouter();
  const { t } = useLanguage();
  const addEntry = useAddCarEntryCallback(carId);

  const handleSubmit = (values: CarEntryFormValues) => {
    addEntry(values.category, values.amount, values.date, values.note);
    router.back();
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerLargeTitle: false,
          headerTitle: t("entry.new.title"),
          headerLeft: () => (
            <Button variant="ghost" onPress={router.back}>
              {t("common.cancel")}
            </Button>
          ),
        }}
      />
      <BodyScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 100,
        }}
      >
        <CarEntryForm
          submitLabel={t("entry.save")}
          onSubmit={handleSubmit}
        />
      </BodyScrollView>
    </>
  );
}
