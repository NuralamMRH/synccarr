import {
  computeTotals,
  filterEntriesByMonth,
  formatAmount,
  formatEntryDate,
  formatMonth,
  getAvailableMonths,
  isValidDate,
  monthKey,
} from "../carMath";

const entries = [
  { category: "maintenance", amount: 5000, date: "2026-09-21" },
  {
    category: "incomeWithoutMaintenance",
    amount: 5773.285,
    date: "2026-09-21",
  },
  { category: "fuel", amount: 4120, date: "2026-09-21" },
  { category: "offline", amount: 1500, date: "2026-12-18" },
];

describe("carMath", () => {
  it("computes income, expenses and actual income", () => {
    const totals = computeTotals(entries);
    expect(totals.income).toBeCloseTo(7273.285);
    expect(totals.expenses).toBe(9120);
    expect(totals.actualIncome).toBeCloseTo(-1846.715);
    expect(totals.count).toBe(4);
  });

  it("filters entries by month", () => {
    expect(filterEntriesByMonth(entries, "2026-09")).toHaveLength(3);
    expect(filterEntriesByMonth(entries, "2026-12")).toHaveLength(1);
    expect(filterEntriesByMonth(entries)).toHaveLength(4);
  });

  it("lists available months newest first", () => {
    expect(getAvailableMonths(entries)).toEqual(["2026-12", "2026-09"]);
  });

  it("formats amounts with thousands separators", () => {
    expect(formatAmount(5000)).toBe("5,000");
    expect(formatAmount(5773.285)).toBe("5,773.285");
    expect(formatAmount(5773.285, "bn")).toBe("৫,৭৭৩.২৮৫");
  });

  it("formats dates and months", () => {
    expect(monthKey("2026-09-21")).toBe("2026-09");
    expect(formatEntryDate("2026-09-21")).toBe("21 September 2026");
    expect(formatMonth("2026-12")).toBe("December 2026");
    expect(formatMonth("2026-12", "bn")).toBe("ডিসেম্বর ২০২৬");
  });

  it("validates dates", () => {
    expect(isValidDate("2026-09-21")).toBe(true);
    expect(isValidDate("2026-02-30")).toBe(false);
    expect(isValidDate("21/09/2026")).toBe(false);
  });
});
