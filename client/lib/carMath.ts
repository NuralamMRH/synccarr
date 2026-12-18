import { getCarCategory } from "@/constants/CarCategories";
import { Language } from "@/i18n/types";

export type EntryLike = {
  category: string;
  amount: number | string;
  date: string;
};

export type CarTotals = {
  income: number;
  expenses: number;
  actualIncome: number;
  count: number;
};

const EN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const BN_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

const toBanglaDigits = (value: string) =>
  value.replace(/\d/g, (digit) => BN_DIGITS[Number(digit)]);

export const toAmount = (value: unknown): number => {
  const amount = typeof value === "number" ? value : Number(value);
  return Number.isFinite(amount) ? amount : 0;
};

export const formatAmount = (
  value: number,
  language: Language = "en",
  maxFractionDigits = 3
) => {
  const amount = Number.isFinite(value) ? value : 0;
  const fixed = amount.toFixed(maxFractionDigits).replace(/\.?0+$/, "");
  const [integerPart, decimalPart] = fixed.split(".");
  const withCommas = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const result = decimalPart ? `${withCommas}.${decimalPart}` : withCommas;
  return language === "bn" ? toBanglaDigits(result) : result;
};

export const formatTk = (value: number, language: Language = "en") =>
  `৳${formatAmount(value, language)}`;

export const computeTotals = (entries: EntryLike[]): CarTotals => {
  let income = 0;
  let expenses = 0;

  entries.forEach((entry) => {
    const amount = toAmount(entry.amount);
    if (getCarCategory(entry.category).direction === "income") {
      income += amount;
    } else {
      expenses += amount;
    }
  });

  return {
    income,
    expenses,
    actualIncome: income - expenses,
    count: entries.length,
  };
};

export const monthKey = (date: string) =>
  typeof date === "string" && date.length >= 7 ? date.slice(0, 7) : "";

export const filterEntriesByMonth = <T extends EntryLike>(
  entries: T[],
  month?: string
): T[] =>
  month ? entries.filter((entry) => monthKey(entry.date) === month) : entries;

export const getAvailableMonths = (entries: EntryLike[]) => {
  const months = new Set<string>();
  entries.forEach((entry) => {
    const key = monthKey(entry.date);
    if (key) months.add(key);
  });
  return Array.from(months).sort().reverse();
};

export const isValidDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

const pad = (value: number) => String(value).padStart(2, "0");

export const toISODate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const todayISO = () => toISODate(new Date());

export const yesterdayISO = () => {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return toISODate(date);
};

export const formatEntryDate = (
  date: string,
  language: Language = "en"
) => {
  if (!isValidDate(date)) return date;
  const [year, month, day] = date.split("-").map(Number);
  const monthName = (language === "bn" ? BN_MONTHS : EN_MONTHS)[month - 1];
  const dayText = pad(day);
  const yearText = String(year);
  return language === "bn"
    ? `${toBanglaDigits(dayText)} ${monthName} ${toBanglaDigits(yearText)}`
    : `${dayText} ${monthName} ${yearText}`;
};

export const formatMonth = (key: string, language: Language = "en") => {
  const [year, month] = key.split("-").map(Number);
  if (!year || !month) return key;
  const monthName = (language === "bn" ? BN_MONTHS : EN_MONTHS)[month - 1];
  return language === "bn"
    ? `${monthName} ${toBanglaDigits(String(year))}`
    : `${monthName} ${year}`;
};
