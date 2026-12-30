import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSchedule, monthlyPayment, summarizeByYear, totalSchedule } from "../js/calc/loan.js";

const MORTGAGE = { amount: 200_000, annualRate: 0.06, years: 30 };

test("monthly payment follows the standard loan formula", () => {
  assert.equal(monthlyPayment(200_000, 0.06, 30), 1199.1);
  assert.equal(monthlyPayment(20_000, 0.07, 5), 396.02);
});

test("at 0% the loan is split evenly and costs no interest", () => {
  assert.equal(monthlyPayment(12_000, 0, 1), 1000);
  const totals = totalSchedule(buildSchedule({ amount: 10_000, annualRate: 0, years: 3 }));
  assert.deepEqual(totals, { months: 36, interest: 0, totalPaid: 10_000 });
});

test("early payments are mostly interest, later ones mostly principal", () => {
  const payments = buildSchedule(MORTGAGE);
  assert.deepEqual(payments[0], { month: 1, payment: 1199.1, interest: 1000, principal: 199.1, balance: 199_800.9 });
  assert.ok(payments.at(-1).principal > payments.at(-1).interest);
});

test("the last payment is adjusted and the balance ends at exactly 0", () => {
  const payments = buildSchedule(MORTGAGE);
  assert.equal(payments.length, 360);
  assert.equal(payments.at(-1).payment, 1200.14);

  for (const amount of [100, 12_345.67, 350_000, 100_000_000]) {
    for (const annualRate of [0, 0.001, 0.0675, 0.4]) {
      for (const years of [1, 15, 50]) {
        const schedule = buildSchedule({ amount, annualRate, years });
        assert.equal(schedule.at(-1).balance, 0, `${amount} at ${annualRate} for ${years} years`);
        assert.ok(schedule.length <= years * 12);
      }
    }
  }
});

test("total paid is the loan plus the interest", () => {
  assert.deepEqual(totalSchedule(buildSchedule(MORTGAGE)), {
    months: 360,
    interest: 231_677.04,
    totalPaid: 431_677.04,
  });
});

test("extra payments end the loan early and cost less interest", () => {
  const payments = buildSchedule({ ...MORTGAGE, extraPayment: 200 });
  assert.deepEqual(totalSchedule(payments), { months: 252, interest: 151_876.18, totalPaid: 351_876.18 });
  assert.equal(payments.at(-1).balance, 0);
});

test("an extra payment bigger than the loan clears it in one month", () => {
  const payments = buildSchedule({ amount: 1_000, annualRate: 0.12, years: 5, extraPayment: 5_000 });
  assert.equal(payments.length, 1);
  assert.equal(payments[0].payment, 1_010);
});

test("yearly summary matches the monthly schedule", () => {
  const payments = buildSchedule({ ...MORTGAGE, extraPayment: 150 });
  const yearly = summarizeByYear(payments);

  assert.equal(yearly.length, Math.ceil(payments.length / 12));
  assert.equal(yearly[0].balance, payments[11].balance);
  assert.equal(yearly.at(-1).balance, 0);
  const principal = yearly.reduce((total, entry) => total + entry.principal, 0);
  assert.ok(Math.abs(principal - MORTGAGE.amount) < 0.005);
});

test("invalid numbers are rejected", () => {
  for (const badAmount of [0, -1, NaN, Infinity, "100"]) {
    assert.throws(() => monthlyPayment(badAmount, 0.06, 30), RangeError);
  }
  for (const badRate of [-0.01, NaN, undefined]) {
    assert.throws(() => monthlyPayment(1_000, badRate, 30), RangeError);
  }
  for (const badYears of [0, 1.5, NaN]) {
    assert.throws(() => monthlyPayment(1_000, 0.06, badYears), RangeError);
  }
  assert.throws(() => buildSchedule({ ...MORTGAGE, extraPayment: -5 }), RangeError);
});
