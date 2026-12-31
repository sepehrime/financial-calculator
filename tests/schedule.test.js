import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSchedule } from "../js/calc/loan.js";
import { payOneMonth, requireNumber, summarizeByYear, totalSchedule } from "../js/calc/schedule.js";

test("a payment covers the interest first, then the balance", () => {
  const { balanceLeft, entry } = payOneMonth({ month: 1, balanceCents: 500_000, annualRate: 0.2, paymentCents: 15_000 });
  assert.equal(balanceLeft, 493_333);
  assert.deepEqual(entry, { month: 1, payment: 150, interest: 83.33, principal: 66.67, balance: 4_933.33 });
});

test("a payment is never more than what is owed", () => {
  const { balanceLeft, entry } = payOneMonth({ month: 1, balanceCents: 10_000, annualRate: 0, paymentCents: 99_999 });
  assert.equal(balanceLeft, 0);
  assert.equal(entry.payment, 100);
});

test("totals add up to the cent", () => {
  const payments = [
    { payment: 0.1, interest: 0.1 },
    { payment: 0.2, interest: 0.2 },
  ];
  assert.deepEqual(totalSchedule(payments), { months: 2, interest: 0.3, totalPaid: 0.3 });
});

test("yearly summary matches the monthly schedule", () => {
  const payments = buildSchedule({ amount: 200_000, annualRate: 0.06, years: 30, extraPayment: 150 });
  const yearly = summarizeByYear(payments);

  assert.equal(yearly.length, Math.ceil(payments.length / 12));
  assert.equal(yearly[0].balance, payments[11].balance);
  assert.equal(yearly.at(-1).balance, 0);
  const principal = yearly.reduce((total, entry) => total + entry.principal, 0);
  assert.ok(Math.abs(principal - 200_000) < 0.005);
});

test("numbers outside the rule are rejected", () => {
  const isPositive = (value) => value > 0;
  for (const badValue of [0, NaN, Infinity, "5", undefined]) {
    assert.throws(() => requireNumber("amount", badValue, isPositive, "more than 0"), RangeError);
  }
});
