import { describe, expect, it } from "vitest";
import type { DimensionRow } from "../../../domain/analytics.ts";
import { MAE_BUCKETS, MFE_BUCKETS } from "../../../domain/execution.ts";
import {
  formatExcursionBucket,
  formatMetric,
  formatR,
  formatShare,
  formatWeekdayBucket,
} from "../format.ts";

const row: DimensionRow = {
  label: "Reversal",
  isNotSet: false,
  trades: 12,
  winRate: 0.5833,
  netPnlCents: -123456,
  avgR: 0.4,
  rCount: 9,
  barRatio: 1,
};

describe("formatR", () => {
  it("prints an R with its sign and two decimals", () => {
    expect(formatR(1.254)).toBe("+1.25R");
    expect(formatR(-0.5)).toBe("-0.50R");
    expect(formatR(0)).toBe("+0.00R");
  });

  it("prints a dash where there is no R", () => {
    expect(formatR(null)).toBe("—");
  });
});

describe("formatShare", () => {
  it("prints a whole percent, or a dash", () => {
    expect(formatShare(0.5833)).toBe("58%");
    expect(formatShare(null)).toBe("—");
  });
});

describe("formatWeekdayBucket", () => {
  it("names a weekday bucket in the interface language", () => {
    expect(formatWeekdayBucket("Monday", "en")).toBe("Monday");
    expect(formatWeekdayBucket("Sunday", "en")).toBe("Sunday");
    expect(formatWeekdayBucket("Monday", "de")).toBe("Montag");
    expect(formatWeekdayBucket("Sunday", "de")).toBe("Sonntag");
  });

  it("abbreviates it for a column axis", () => {
    expect(formatWeekdayBucket("Wednesday", "en", true)).toBe("Wed");
    expect(formatWeekdayBucket("Wednesday", "de", true)).toBe("Mi");
  });

  it("prints a label that is no weekday as it arrived", () => {
    expect(formatWeekdayBucket("7", "de")).toBe("7");
  });
});

describe("formatExcursionBucket", () => {
  const over = (bound: string) => `over ${bound}R`;

  it("prints a bucket's bounds in the language's number format", () => {
    expect(formatExcursionBucket(MAE_BUCKETS[1], "en", over)).toBe(
      "0.25 – 0.5R",
    );
    expect(formatExcursionBucket(MAE_BUCKETS[1], "de", over)).toBe(
      "0,25 – 0,5R",
    );
    expect(formatExcursionBucket(MFE_BUCKETS[2], "de", over)).toBe("1 – 2R");
  });

  it("hands the open top bucket's bound to the dictionary wording", () => {
    const top = MAE_BUCKETS[MAE_BUCKETS.length - 1];
    expect(formatExcursionBucket(top, "en", over)).toBe("over 1R");
    expect(
      formatExcursionBucket({ from: 1.5, to: null }, "de", (r) => `über ${r}R`),
    ).toBe("über 1,5R");
  });
});

describe("formatMetric", () => {
  it("prints the figure of the switched metric", () => {
    expect(formatMetric(row, "pnl", "USD")).toBe("-$1,234.56");
    expect(formatMetric(row, "winRate", "USD")).toBe("58%");
    expect(formatMetric(row, "avgR", "USD")).toBe("+0.40R");
    expect(formatMetric(row, "trades", "USD")).toBe("12");
  });

  it("prints money in the display currency with its sign", () => {
    expect(formatMetric({ ...row, netPnlCents: 5000 }, "pnl", "EUR")).toBe(
      "+€50.00",
    );
  });
});

describe("interface language", () => {
  it("prints R, shares and metrics in German format", () => {
    expect(formatR(1.254, "de")).toBe("+1,25R");
    expect(formatShare(0.5833, "de")).toBe("58 %");
    expect(formatMetric(row, "pnl", "USD", "de")).toBe("-1.234,56 $");
    expect(formatMetric(row, "avgR", "USD", "de")).toBe("+0,40R");
  });
});
