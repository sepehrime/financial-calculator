import assert from "node:assert/strict";
import { test } from "node:test";
import { growContributions, growStartingAmount, projectSavings } from "../js/calc/growth.js";

function assertMoney(actual, expected) {
  assert.ok(Math.abs(actual - expected) <= 0.005, `expected ${expected}, got ${actual}`);
}

test("a starting amount grows with monthly compounding", () => {
  assertMoney(growStartingAmount(10_000, 0.05, 10), 16_470.09);
});

test("monthly contributions grow from the end of each month", () => {
  assertMoney(growContributions(500, 0.07, 30), 609_985.5);
});

test("at 0% you get back exactly what you put in", () => {
  assert.equal(growStartingAmount(10_000, 0, 10), 10_000);
  assert.equal(growContributions(200, 0, 10), 24_000);
  assert.equal(projectSavings({ startingAmount: 10_000, monthlyContribution: 200, annualRate: 0, years: 10 }).at(-1).interest, 0);
});

test("the formulas match adding interest one month at a time", () => {
  const inputs = { startingAmount: 10_000, monthlyContribution: 200, annualRate: 0.05, years: 10 };
  const yearly = projectSavings(inputs);

  let balance = inputs.startingAmount;
  for (let month = 1; month <= 120; month += 1) {
    balance += (balance * inputs.annualRate) / 12;
    balance += inputs.monthlyContribution;
    if (month % 12 === 0) assertMoney(yearly[month / 12 - 1].balance, balance);
  }
});

test("each year has running totals that add up", () => {
  const yearly = projectSavings({ startingAmount: 1_000, monthlyContribution: 100, annualRate: 0.06, years: 3 });

  assert.deepEqual(yearly.map((entry) => entry.year), [1, 2, 3]);
  assert.deepEqual(yearly.map((entry) => entry.moneyPutIn), [2_200, 3_400, 4_600]);
  for (const entry of yearly) assertMoney(entry.moneyPutIn + entry.interest, entry.balance);
});

test("invalid numbers are rejected", () => {
  for (const badValue of [-1, NaN, Infinity, undefined, "100"]) {
    assert.throws(() => growStartingAmount(badValue, 0.05, 10), RangeError);
    assert.throws(() => growContributions(100, badValue, 10), RangeError);
  }
  for (const badYears of [0, 1.5, -2, NaN]) {
    assert.throws(
      () => projectSavings({ startingAmount: 1, monthlyContribution: 1, annualRate: 0.05, years: badYears }),
      RangeError,
    );
  }
});
