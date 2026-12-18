import { getCarCategory } from "@/constants/CarCategories";
import { Language } from "@/i18n/types";

export type EntryLike = {
  category: string;
  amount: number | string;
  date: string;
  splitWeeks?: number | string;
  weekStart?: string;
};

export type CarTotals = {
  income: number;
  expenses: number;
  fuel: number;
  fees: number;
  maintenance: number;
  oil: number;
  mainEarning: number;
  driverIncome: number;
  ownerIncome: number;
  ownerMainEarning: number;
  actualIncome: number;
  count: number;
};

export type DashboardFilter =
  | { period: "week"; weekStart: string }
  | { period: "twoWeeks"; weekStart: string }
  | { period: "month"; month: string }
  | { period: "all" };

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

const EN_SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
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

const pad = (value: number) => String(value).padStart(2, "0");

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
  let fuel = 0;
  let fees = 0;
  let maintenance = 0;
  let oil = 0;
  let otherExpenses = 0;

  entries.forEach((entry) => {
    const amount = toAmount(entry.amount);
    const category = getCarCategory(entry.category);

    switch (category.id) {
      case "uberCash":
      case "pathaoCash":
      case "offline":
      case "incomeWithoutMaintenance":
        income += amount;
        break;
      case "driverIncome":
        // Driver income is calculated automatically now.
        break;
      case "fuel":
        fuel += amount;
        break;
      case "uberFee":
      case "pathaoFee":
        fees += amount;
        break;
      case "maintenance":
        maintenance += amount;
        break;
      case "oil":
        oil += amount;
        break;
      default:
        if (category.direction === "income") {
          income += amount;
        } else {
          otherExpenses += amount;
        }
    }
  });

  const mainEarning = income - fuel - fees;
  const driverIncome = mainEarning / 2;
  const ownerIncome = mainEarning / 2;
  const ownerMainEarning =
    ownerIncome - maintenance - oil - otherExpenses;
  const expenses = fuel + fees + maintenance + oil + otherExpenses;

  return {
    income,
    expenses,
    fuel,
    fees,
    maintenance,
    oil,
    mainEarning,
    driverIncome,
    ownerIncome,
    ownerMainEarning,
    actualIncome: ownerMainEarning,
    count: entries.length,
  };
};

export const monthKey = (date: string) =>
  typeof date === "string" && date.length >= 7 ? date.slice(0, 7) : "";

export const getAvailableMonths = (entries: EntryLike[]) => {
  const months = new Set<string>();
  expandEntriesByWeeks(entries).forEach((entry) => {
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

export const toISODate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parseISODate = (value: string): Date | null => {
  if (!isValidDate(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const addDaysISO = (value: string, days: number) => {
  const date = parseISODate(value);
  if (!date) return value;
  date.setDate(date.getDate() + days);
  return toISODate(date);
};

export const todayISO = () => toISODate(new Date());

export const yesterdayISO = () => {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return toISODate(date);
};

// Weeks run Monday (start) to Sunday (end).
export const getWeekStartISO = (value: string = todayISO()) => {
  const date = parseISODate(value);
  if (!date) return value;
  const offset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - offset);
  return toISODate(date);
};

export const getWeekEndISO = (weekStart: string) =>
  addDaysISO(weekStart, 6);

export const weekKey = (date: string) => {
  const value = typeof date === "string" ? date.slice(0, 10) : "";
  return isValidDate(value) ? getWeekStartISO(value) : "";
};

// Returns the date used to group an entry into a week or month. A late entry
// can be assigned to an earlier week via `weekStart`, even when it was recorded
// on a later date (for example an entry made on 15 Dec for 7-13 Dec).
export const entryPeriodDate = (entry: EntryLike) => {
  const override =
    typeof entry.weekStart === "string" ? entry.weekStart.slice(0, 10) : "";
  return isValidDate(override) ? getWeekStartISO(override) : entry.date;
};

export const filterEntriesByMonth = <T extends EntryLike>(
  entries: T[],
  month?: string
): T[] =>
  month
    ? entries.filter((entry) => monthKey(entryPeriodDate(entry)) === month)
    : entries;

export const getAvailableWeeks = (entries: EntryLike[]) => {
  const weeks = new Set<string>();
  expandEntriesByWeeks(entries).forEach((entry) => {
    const key = weekKey(entry.date);
    if (key) weeks.add(key);
  });
  const currentWeek = getWeekStartISO(todayISO());
  if (currentWeek) weeks.add(currentWeek);
  return Array.from(weeks).sort().reverse();
};

export const currentWeekFilter = (): DashboardFilter => ({
  period: "week",
  weekStart: getWeekStartISO(todayISO()),
});

export const currentTwoWeekFilter = (): DashboardFilter => ({
  period: "twoWeeks",
  weekStart: getWeekStartISO(todayISO()),
});

export const currentMonthFilter = (): DashboardFilter => ({
  period: "month",
  month: monthKey(todayISO()),
});

// A 2-week entry is split equally between its own week and the previous week.
// The base week comes from `weekStart` when set, otherwise from the entry date.
export const expandEntriesByWeeks = (entries: EntryLike[]): EntryLike[] => {
  const expanded: EntryLike[] = [];
  entries.forEach((entry) => {
    const parsedWeeks = Math.round(toAmount(entry.splitWeeks ?? 1));
    const weeks = Math.max(1, Math.min(12, parsedWeeks || 1));
    const amount = toAmount(entry.amount);
    const baseDate = entryPeriodDate(entry);
    for (let index = 0; index < weeks; index += 1) {
      expanded.push({
        ...entry,
        weekStart: undefined,
        amount: amount / weeks,
        date: index === 0 ? baseDate : addDaysISO(baseDate, -7 * index),
      });
    }
  });
  return expanded;
};

export const filterEntriesByPeriod = <T extends EntryLike>(
  entries: T[],
  filter: DashboardFilter
): T[] => {
  if (filter.period === "all") return entries;
  if (filter.period === "month") {
    return entries.filter(
      (entry) => monthKey(entryPeriodDate(entry)) === filter.month
    );
  }
  const rangeStart =
    filter.period === "twoWeeks"
      ? addDaysISO(filter.weekStart, -7)
      : filter.weekStart;
  const rangeEnd = getWeekEndISO(filter.weekStart);
  return entries.filter((entry) => {
    const value = entryPeriodDate(entry);
    return value >= rangeStart && value <= rangeEnd;
  });
};

export const computePeriodTotals = (
  entries: EntryLike[],
  filter?: DashboardFilter
): CarTotals => {
  const expanded = expandEntriesByWeeks(entries);
  const filtered = filter
    ? filterEntriesByPeriod(expanded, filter)
    : expanded;
  return computeTotals(filtered);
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

export const formatWeekRange = (
  weekStart: string,
  language: Language = "en"
) =>
  formatDateRange(
    weekStart,
    getWeekEndISO(weekStart),
    language
  );

export const formatTwoWeekRange = (
  weekStart: string,
  language: Language = "en"
) =>
  formatDateRange(
    addDaysISO(weekStart, -7),
    getWeekEndISO(weekStart),
    language
  );

const formatDateRange = (
  startISO: string,
  endISO: string,
  language: Language = "en"
) => {
  const start = parseISODate(startISO);
  const end = parseISODate(endISO);
  if (!start || !end) return startISO;

  const startMonth = (language === "bn" ? BN_MONTHS : EN_SHORT_MONTHS)[
    start.getMonth()
  ];
  const endMonth = (language === "bn" ? BN_MONTHS : EN_SHORT_MONTHS)[
    end.getMonth()
  ];
  const startDay = pad(start.getDate());
  const endDay = pad(end.getDate());
  const startYear = String(start.getFullYear());
  const endYear = String(end.getFullYear());

  let result: string;
  if (startYear === endYear && start.getMonth() === end.getMonth()) {
    result = `${startDay} – ${endDay} ${startMonth} ${startYear}`;
  } else if (startYear === endYear) {
    result = `${startDay} ${startMonth} – ${endDay} ${endMonth} ${startYear}`;
  } else {
    result = `${startDay} ${startMonth} ${startYear} – ${endDay} ${endMonth} ${endYear}`;
  }

  return language === "bn" ? toBanglaDigits(result) : result;
};

export const formatWeekday = (
  dayIndex: number,
  language: Language = "en"
) => {
  const en = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const bn = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"];
  return (language === "bn" ? bn : en)[dayIndex] ?? "";
};

export const daysInMonth = (year: number, monthIndex: number) =>
  new Date(year, monthIndex + 1, 0).getDate();

export const firstWeekdayOfMonth = (year: number, monthIndex: number) =>
  new Date(year, monthIndex, 1).getDay();
