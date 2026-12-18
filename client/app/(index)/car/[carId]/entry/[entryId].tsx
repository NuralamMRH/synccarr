import React from "react";
import { Alert } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import CarEntryForm, {
  CarEntryFormValues,
} from "@/components/CarEntryForm";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import Button from "@/components/ui/button";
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
  const { t } = useLanguage();

  const [category, setCategory] = useCarEntryCell(
    carId,
    entryId,
    "category"
  );
  const [amount, setAmount] = useCarEntryCell(carId, entryId, "amount");
  const [date, setDate] = useCarEntryCell(carId, entryId, "date");
  const [note, setNote] = useCarEntryCell(carId, entryId, "note");
  const [createdAt] = useCarEntryCell(carId, entryId, "createdAt");
  const [, setUpdatedAt] = useCarEntryCell(carId, entryId, "updatedAt");
  const createdBy = useCarEntryCreatedByNickname(carId, entryId);
  const deleteEntry = useDelCarEntryCallback(carId, entryId);

  if (category === undefined) {
    return null;
  }

  const handleSubmit = (values: CarEntryFormValues) => {
    setCategory(values.category);
    setAmount(values.amount);
    setDate(values.date);
    setNote(values.note);
    setUpdatedAt(new Date().toISOString());
    router.back();
  };

  const handleDelete = () => {
    Alert.alert(t("entry.delete"), "", [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: () => {
          deleteEntry();
          router.back();
        },
      },
    ]);
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerLargeTitle: false,
          headerTitle: t("entry.edit.title"),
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
          initialCategory={category}
          initialAmount={amount}
          initialDate={date}
          initialNote={note}
          submitLabel={t("common.save")}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
          createdBy={createdBy ?? t("common.unknownUser")}
          createdAt={createdAt}
        />
      </BodyScrollView>
    </>
  );
}
