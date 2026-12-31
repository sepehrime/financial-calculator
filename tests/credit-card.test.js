import assert from "node:assert/strict";
import { test } from "node:test";
import { firstMonthInterest, payOffCard, paymentToFinishIn } from "../js/calc/credit-card.js";
import { totalSchedule } from "../js/calc/schedule.js";

const CARD = { balance: 5_000, annualRate: 0.2 };

test("a fixed payment clears the card, with a smaller last payment", () => {
  const { status, payments } = payOffCard({ ...CARD, payment: 150 });
  assert.equal(status, "paidOff");
  assert.deepEqual(totalSchedule(payments), { months: 50, interest: 2_359.09, totalPaid: 7_359.09 });
  assert.equal(payments.at(-1).payment, 9.09);
  assert.equal(payments.at(-1).balance, 0);
});

test("a larger payment is faster and cheaper", () => {
  const { payments } = payOffCard({ ...CARD, payment: 200 });
  assert.deepEqual(totalSchedule(payments), { months: 33, interest: 1_522.13, totalPaid: 6_522.13 });
});

test("at 0% you only pay back the balance", () => {
  const { payments } = payOffCard({ balance: 1_000, annualRate: 0, payment: 300 });
  assert.deepEqual(totalSchedule(payments), { months: 4, interest: 0, totalPaid: 1_000 });
});

test("a payment that doesn't beat the interest never clears the card", () => {
  assert.equal(firstMonthInterest(5_000, 0.2), 83.33);
  assert.deepEqual(payOffCard({ ...CARD, payment: 50 }), { status: "never" });
  assert.deepEqual(payOffCard({ ...CARD, payment: 83.33 }), { status: "never" });
  assert.equal(payOffCard({ ...CARD, payment: 83.34 }).status, "paidOff");
});

test("a payoff of more than 100 years is reported, not calculated", () => {
  assert.deepEqual(payOffCard({ balance: 1_000_000, annualRate: 0, payment: 1 }), { status: "tooLong" });
});

test("the goal payment finishes on time, and one cent less would not", () => {
  for (const balance of [1, 750.25, 5_000, 1_000_000]) {
    for (const annualRate of [0, 0.05, 0.2, 0.6]) {
      for (const months of [1, 24, 60, 360]) {
        const payment = paymentToFinishIn({ balance, annualRate, months });
        const label = `${balance} at ${annualRate} in ${months} months`;
        const onTime = payOffCard({ balance, annualRate, payment });
        assert.equal(onTime.status, "paidOff", label);
        assert.ok(onTime.payments.length <= months, label);

        const oneCentLess = Math.round(payment * 100 - 1) / 100;
        if (oneCentLess > 0) {
          const late = payOffCard({ balance, annualRate, payment: oneCentLess });
          assert.ok(late.status !== "paidOff" || late.payments.length > months, `${label}, one cent less`);
        }
      }
    }
  }
});

test("invalid numbers are rejected", () => {
  for (const badValue of [0, -1, NaN, Infinity, "100"]) {
    assert.throws(() => payOffCard({ ...CARD, balance: badValue, payment: 100 }), RangeError);
    assert.throws(() => payOffCard({ ...CARD, payment: badValue }), RangeError);
    assert.throws(() => paymentToFinishIn({ ...CARD, months: badValue }), RangeError);
  }
  assert.throws(() => payOffCard({ balance: 100, annualRate: -0.1, payment: 50 }), RangeError);
  assert.throws(() => paymentToFinishIn({ ...CARD, months: 2.5 }), RangeError);
});
