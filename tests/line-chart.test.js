import assert from "node:assert/strict";
import { test } from "node:test";
import { moneyTicks, timeTicks } from "../js/ui/line-chart.js";

test("money axis uses round steps and always reaches the largest amount", () => {
  assert.deepEqual(moneyTicks(200_000), [0, 50_000, 100_000, 150_000, 200_000]);
  for (const max of [100, 999, 12_345.67, 350_000, 100_000_000]) {
    const ticks = moneyTicks(max);
    assert.equal(ticks[0], 0);
    assert.ok(ticks.at(-1) >= max, `${ticks.at(-1)} covers ${max}`);
    assert.ok(ticks.length <= 6);
  }
  assert.deepEqual(moneyTicks(0), [0]);
});

test("time axis uses years for long loans and months for short ones", () => {
  const long = timeTicks(360);
  assert.equal(long.unit, "year");
  assert.deepEqual(long.ticks.map((tick) => tick.label), ["0", "5", "10", "15", "20", "25", "30"]);
  assert.equal(long.ticks.at(-1).month, 360);

  const short = timeTicks(12);
  assert.equal(short.unit, "month");
  assert.deepEqual(short.ticks.map((tick) => tick.month), [0, 2, 4, 6, 8, 10, 12]);
});

test("time axis never gets crowded", () => {
  for (let months = 1; months <= 600; months += 1) {
    assert.ok(timeTicks(months).ticks.length <= 7, `${months} months`);
  }
});
