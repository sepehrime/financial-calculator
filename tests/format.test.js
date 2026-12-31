import assert from "node:assert/strict";
import { test } from "node:test";
import { formatMoney, formatMoneyShort, formatMonths, formatPercent } from "../js/ui/format.js";

test("money has a dollar sign, commas and two decimals", () => {
  assert.equal(formatMoney(1199.1010503), "$1,199.10");
  assert.equal(formatMoney(609985.4978879), "$609,985.50");
  assert.equal(formatMoney(0), "$0.00");
});

test("negative money keeps its sign, but zero never has one", () => {
  assert.equal(formatMoney(-25.5), "-$25.50");
  assert.equal(formatMoney(-0.001), "$0.00");
});

test("percentages come from decimals and drop unneeded zeros", () => {
  assert.equal(formatPercent(0.06), "6%");
  assert.equal(formatPercent(0.065), "6.5%");
  assert.equal(formatPercent(0.06875), "6.88%");
  assert.equal(formatPercent(0), "0%");
});

test("short money fits on a chart axis", () => {
  assert.equal(formatMoneyShort(0), "$0");
  assert.equal(formatMoneyShort(150_000), "$150K");
  assert.equal(formatMoneyShort(2_500), "$2.5K");
  assert.equal(formatMoneyShort(100_000_000), "$100M");
});

test("months become years and months", () => {
  assert.equal(formatMonths(1), "1 month");
  assert.equal(formatMonths(12), "1 year");
  assert.equal(formatMonths(27), "2 years 3 months");
  assert.equal(formatMonths(360), "30 years");
});

test("anything that is not a real number is rejected", () => {
  for (const badValue of [NaN, Infinity, undefined, null, "100"]) {
    assert.throws(() => formatMoney(badValue), TypeError);
    assert.throws(() => formatPercent(badValue), TypeError);
  }
});
