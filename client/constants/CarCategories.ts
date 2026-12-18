import { TranslationKey } from "@/i18n/translations";

export type EntryDirection = "income" | "expense";

export type CarCategoryId =
  | "uberCash"
  | "pathaoCash"
  | "offline"
  | "uberFee"
  | "pathaoFee"
  | "fuel"
  | "oil"
  | "maintenance"
  | "driverIncome"
  | "incomeWithoutMaintenance";

export type CarCategory = {
  id: CarCategoryId;
  labelKey: TranslationKey;
  emoji: string;
  direction: EntryDirection;
  selectable?: boolean;
};

const ALL_CAR_CATEGORIES: CarCategory[] = [
  {
    id: "uberCash",
    labelKey: "category.uberCash",
    emoji: "🚕",
    direction: "income",
  },
  {
    id: "pathaoCash",
    labelKey: "category.pathaoCash",
    emoji: "🛵",
    direction: "income",
  },
  {
    id: "offline",
    labelKey: "category.offline",
    emoji: "📴",
    direction: "income",
  },
  {
    id: "uberFee",
    labelKey: "category.uberFee",
    emoji: "💸",
    direction: "expense",
  },
  {
    id: "pathaoFee",
    labelKey: "category.pathaoFee",
    emoji: "💸",
    direction: "expense",
  },
  {
    id: "fuel",
    labelKey: "category.fuel",
    emoji: "⛽",
    direction: "expense",
  },
  {
    id: "oil",
    labelKey: "category.oil",
    emoji: "🛢️",
    direction: "expense",
  },
  {
    id: "maintenance",
    labelKey: "category.maintenance",
    emoji: "🔧",
    direction: "expense",
  },
  // Legacy categories kept for existing entries. Driver income is now
  // calculated automatically and should not be added manually.
  {
    id: "driverIncome",
    labelKey: "category.driverIncome",
    emoji: "🧑‍✈️",
    direction: "income",
    selectable: false,
  },
  {
    id: "incomeWithoutMaintenance",
    labelKey: "category.incomeWithoutMaintenance",
    emoji: "💰",
    direction: "income",
    selectable: false,
  },
];

export const CAR_CATEGORIES: CarCategory[] = ALL_CAR_CATEGORIES.filter(
  (category) => category.selectable !== false
);

export const DEFAULT_CAR_CATEGORY: CarCategoryId = "uberCash";

export const getCarCategory = (
  id: string | null | undefined
): CarCategory =>
  ALL_CAR_CATEGORIES.find((category) => category.id === id) ??
  ALL_CAR_CATEGORIES[0];

export const isIncomeCategory = (id: string | null | undefined) =>
  getCarCategory(id).direction === "income";
