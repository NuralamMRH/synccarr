import { TranslationKey } from "@/i18n/translations";

export type EntryDirection = "income" | "expense";

export type CarCategoryId =
  | "maintenance"
  | "fuel"
  | "driverIncome"
  | "incomeWithoutMaintenance"
  | "offline";

export type CarCategory = {
  id: CarCategoryId;
  labelKey: TranslationKey;
  emoji: string;
  direction: EntryDirection;
};

export const CAR_CATEGORIES: CarCategory[] = [
  {
    id: "maintenance",
    labelKey: "category.maintenance",
    emoji: "🔧",
    direction: "expense",
  },
  {
    id: "fuel",
    labelKey: "category.fuel",
    emoji: "⛽",
    direction: "expense",
  },
  {
    id: "driverIncome",
    labelKey: "category.driverIncome",
    emoji: "🧑‍✈️",
    direction: "income",
  },
  {
    id: "incomeWithoutMaintenance",
    labelKey: "category.incomeWithoutMaintenance",
    emoji: "💰",
    direction: "income",
  },
  {
    id: "offline",
    labelKey: "category.offline",
    emoji: "📴",
    direction: "income",
  },
];

export const DEFAULT_CAR_CATEGORY: CarCategoryId = "maintenance";

export const getCarCategory = (
  id: string | null | undefined
): CarCategory =>
  CAR_CATEGORIES.find((category) => category.id === id) ?? CAR_CATEGORIES[0];

export const isIncomeCategory = (id: string | null | undefined) =>
  getCarCategory(id).direction === "income";
