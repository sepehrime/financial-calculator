import assert from "node:assert/strict";
import { test } from "node:test";
import { growStartingAmount } from "../js/calc/growth.js";
import {
  atFuturePrices,
  inTodaysMoney,
  monthlySavingsForGoal,
  priceIncrease,
  projectRetirement,
} from "../js/calc/retirement.js";

function assertMoney(actual, expected) {
  assert.ok(Math.abs(actual - expected) <= 0.005, `expected ${expected}, got ${actual}`);
}

const SAVER = {
  currentAge: 35,
  yearsToGo: 30,
  startingAmount: 25_000,
  monthlyContribution: 500,
  annualRate: 0.06,
  inflation: 0.03,
};

test("inflation shrinks what a future amount will buy", () => {
  // Uses the unrounded balance, as the app does. Rounding it to 16,470.09
  // first would give 12,255.29.
  const balance = growStartingAmount(10_000, 0.05, 10);
  assertMoney(inTodaysMoney(balance, 0.03, 10), 12_255.3);
});

test("converting to future prices and back gives the same amount", () => {
  assertMoney(atFuturePrices(100, 0.03, 1), 103);
  assertMoney(inTodaysMoney(atFuturePrices(500_000, 0.03, 30), 0.03, 30), 500_000);
});

test("at 0% inflation nothing changes", () => {
  assert.equal(priceIncrease(0, 30), 1);
  assert.equal(inTodaysMoney(1_000, 0, 30), 1_000);
});

test("projection runs to retirement age, matching a month-by-month count", () => {
  const yearly = projectRetirement(SAVER);
  assert.equal(yearly.length, 30);
  assert.equal(yearly[0].age, 36);
  assert.equal(yearly.at(-1).age, 65);

  let balance = SAVER.startingAmount;
  for (let month = 1; month <= 360; month += 1) balance += balance * (0.06 / 12) + 500;
  assertMoney(yearly.at(-1).balance, balance);

  let buyingPower = balance;
  for (let year = 1; year <= 30; year += 1) buyingPower /= 1.03;
  assertMoney(yearly.at(-1).todaysMoney, buyingPower);
});

test("the suggested saving reaches the goal, and one cent less would not", () => {
  for (const annualRate of [0, 0.06, 0.12]) {
    for (const inflation of [0, 0.03]) {
      for (const yearsToGo of [1, 10, 30]) {
        const plan = { ...SAVER, goal: 500_000, annualRate, inflation, yearsToGo };
        const needed = monthlySavingsForGoal(plan);
        const resultOf = (monthlyContribution) =>
          projectRetirement({ ...plan, monthlyContribution }).at(-1).todaysMoney;
        const label = `${annualRate} return, ${inflation} inflation, ${yearsToGo} years`;

        assert.ok(resultOf(needed) >= plan.goal - 0.005, label);
        // At high returns, existing savings can be enough by themselves.
        if (needed > 0) assert.ok(resultOf(needed - 0.01) < plan.goal, label);
      }
    }
  }
});

test("nothing more is needed when existing savings already reach the goal", () => {
  assert.equal(monthlySavingsForGoal({ ...SAVER, goal: 20_000 }), 0);
});

test("invalid numbers are rejected", () => {
  for (const badValue of [-1, NaN, Infinity, "100"]) {
    assert.throws(() => inTodaysMoney(badValue, 0.03, 10), RangeError);
    assert.throws(() => inTodaysMoney(100, badValue, 10), RangeError);
    assert.throws(() => monthlySavingsForGoal({ ...SAVER, goal: badValue }), RangeError);
  }
  for (const badYears of [0, 1.5, NaN]) {
    assert.throws(() => projectRetirement({ ...SAVER, yearsToGo: badYears }), RangeError);
    assert.throws(() => monthlySavingsForGoal({ ...SAVER, goal: 1, yearsToGo: badYears }), RangeError);
  }
});
