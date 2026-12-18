import {
  computePeriodTotals,
  computeTotals,
  currentMonthFilter,
  currentWeekFilter,
  filterEntriesByMonth,
  filterEntriesByPeriod,
  formatAmount,
  formatEntryDate,
  formatMonth,
  formatTwoWeekRange,
  formatWeekRange,
  getAvailableMonths,
  getAvailableWeeks,
  getWeekEndISO,
  getWeekStartISO,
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

const rideshareEntries = [
  { category: "uberCash", amount: 10000, date: "2026-12-14" },
  { category: "pathaoCash", amount: 5000, date: "2026-12-15" },
  { category: "offline", amount: 1000, date: "2026-12-16" },
  { category: "fuel", amount: 2000, date: "2026-12-14" },
  { category: "uberFee", amount: 1500, date: "2026-12-14" },
  { category: "pathaoFee", amount: 500, date: "2026-12-15" },
  { category: "maintenance", amount: 800, date: "2026-12-16" },
  { category: "oil", amount: 300, date: "2026-12-17" },
];

describe("carMath", () => {
  it("computes totals and owner earning from the rideshare formula", () => {
    const totals = computeTotals(rideshareEntries);
    expect(totals.income).toBe(16000);
    expect(totals.fuel).toBe(2000);
    expect(totals.fees).toBe(2000);
    expect(totals.maintenance).toBe(800);
    expect(totals.oil).toBe(300);
    expect(totals.expenses).toBe(5100);
    expect(totals.mainEarning).toBe(12000);
    expect(totals.driverIncome).toBe(6000);
    expect(totals.ownerIncome).toBe(6000);
    expect(totals.ownerMainEarning).toBe(4900);
    expect(totals.actualIncome).toBe(4900);
    expect(totals.count).toBe(8);
  });

  it("computes legacy entries without counting legacy driver income", () => {
    const totals = computeTotals(entries);
    expect(totals.income).toBeCloseTo(7273.285);
    expect(totals.expenses).toBe(9120);
    expect(totals.mainEarning).toBeCloseTo(3153.285);
    expect(totals.driverIncome).toBeCloseTo(1576.6425);
    expect(totals.ownerIncome).toBeCloseTo(1576.6425);
    expect(totals.ownerMainEarning).toBeCloseTo(-3423.3575);
    expect(totals.actualIncome).toBeCloseTo(-3423.3575);
    expect(totals.count).toBe(4);

    const withLegacyDriverIncome = computeTotals([
      ...entries,
      { category: "driverIncome", amount: 9999, date: "2026-12-18" },
    ]);
    expect(withLegacyDriverIncome.income).toBeCloseTo(7273.285);
  });

  it("filters entries by month and week", () => {
    expect(filterEntriesByMonth(entries, "2026-09")).toHaveLength(3);
    expect(filterEntriesByMonth(entries, "2026-12")).toHaveLength(1);
    expect(filterEntriesByMonth(entries)).toHaveLength(4);

    expect(getWeekStartISO("2026-12-18")).toBe("2026-12-14");
    expect(getWeekEndISO("2026-12-14")).toBe("2026-12-20");
    expect(
      filterEntriesByPeriod(rideshareEntries, {
        period: "week",
        weekStart: "2026-12-14",
      })
    ).toHaveLength(8);
    expect(
      filterEntriesByPeriod(rideshareEntries, {
        period: "week",
        weekStart: "2026-12-07",
      })
    ).toHaveLength(0);
  });

  it("splits a 2-week entry into half for this week and previous week", () => {
    const biweekly = [
      {
        category: "uberCash",
        amount: 1000,
        date: "2026-12-18",
        splitWeeks: 2,
      },
    ];
    const currentWeek = computePeriodTotals(biweekly, {
      period: "week",
      weekStart: "2026-12-14",
    });
    const previousWeek = computePeriodTotals(biweekly, {
      period: "week",
      weekStart: "2026-12-07",
    });
    const month = computePeriodTotals(biweekly, {
      period: "month",
      month: "2026-12",
    });
    expect(currentWeek.income).toBe(500);
    expect(previousWeek.income).toBe(500);
    expect(month.income).toBe(1000);
    expect(getAvailableWeeks(biweekly)).toEqual(
      expect.arrayContaining(["2026-12-14", "2026-12-07"])
    );

    const crossMonth = [
      {
        category: "uberCash",
        amount: 1000,
        date: "2026-01-02",
        splitWeeks: 2,
      },
    ];
    expect(getAvailableMonths(crossMonth)).toEqual(
      expect.arrayContaining(["2026-01", "2025-12"])
    );
  });

  it("totals a two-week filter across the current and previous week", () => {
    const biweekly = [
      {
        category: "uberCash",
        amount: 1000,
        date: "2026-12-18",
        splitWeeks: 2,
      },
    ];
    const twoWeeks = computePeriodTotals(biweekly, {
      period: "twoWeeks",
      weekStart: "2026-12-14",
    });
    expect(twoWeeks.income).toBe(1000);
    expect(twoWeeks.count).toBe(2);
    expect(
      filterEntriesByPeriod(biweekly, {
        period: "twoWeeks",
        weekStart: "2026-12-14",
      })
    ).toHaveLength(1);

    const mixed = [
      { category: "uberCash", amount: 500, date: "2026-12-18" },
      { category: "uberCash", amount: 300, date: "2026-12-09" },
      { category: "uberCash", amount: 200, date: "2026-12-01" },
    ];
    expect(
      computePeriodTotals(mixed, {
        period: "twoWeeks",
        weekStart: "2026-12-14",
      }).income
    ).toBe(800);
    expect(formatTwoWeekRange("2026-12-14")).toBe("07 – 20 Dec 2026");
  });

  it("assigns a late entry to the week it belongs to", () => {
    const late = [
      {
        category: "uberCash",
        amount: 1000,
        date: "2026-12-15",
        weekStart: "2026-12-07",
      },
    ];

    expect(
      computePeriodTotals(late, { period: "week", weekStart: "2026-12-07" })
        .income
    ).toBe(1000);
    expect(
      computePeriodTotals(late, { period: "week", weekStart: "2026-12-14" })
        .income
    ).toBe(0);

    expect(
      filterEntriesByPeriod(late, {
        period: "week",
        weekStart: "2026-12-07",
      })
    ).toHaveLength(1);
    expect(
      filterEntriesByPeriod(late, {
        period: "week",
        weekStart: "2026-12-14",
      })
    ).toHaveLength(0);

    expect(getAvailableWeeks(late)).toContain("2026-12-07");

    const lateMonth = [
      {
        category: "offline",
        amount: 500,
        date: "2026-01-02",
        weekStart: "2025-12-29",
      },
    ];
    expect(
      computePeriodTotals(lateMonth, { period: "month", month: "2025-12" })
        .income
    ).toBe(500);
  });

  it("lists available months and weeks newest first", () => {
    expect(getAvailableMonths(entries)).toEqual(["2026-12", "2026-09"]);
    expect(getAvailableWeeks(entries)).toContain("2026-12-14");
    expect(currentWeekFilter().period).toBe("week");
    expect(currentMonthFilter().period).toBe("month");
  });

  it("formats amounts, dates, months and week ranges", () => {
    expect(formatAmount(5000)).toBe("5,000");
    expect(formatAmount(5773.285)).toBe("5,773.285");
    expect(formatAmount(5773.285, "bn")).toBe("৫,৭৭৩.২৮৫");
    expect(monthKey("2026-09-21")).toBe("2026-09");
    expect(formatEntryDate("2026-09-21")).toBe("21 September 2026");
    expect(formatMonth("2026-12")).toBe("December 2026");
    expect(formatMonth("2026-12", "bn")).toBe("ডিসেম্বর ২০২৬");
    expect(formatWeekRange("2026-12-14")).toBe("14 – 20 Dec 2026");
  });

  it("validates dates", () => {
    expect(isValidDate("2026-09-21")).toBe(true);
    expect(isValidDate("2026-02-30")).toBe(false);
    expect(isValidDate("21/09/2026")).toBe(false);
  });
});
