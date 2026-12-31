// Credit card payoff. Pure math: numbers in, numbers out.
// Rates are decimals (0.2, not 20).

import { MONTHS_PER_YEAR, interestFor, payOneMonth, requireNumber, toCents, toDollars } from "./schedule.js";

/** Payoffs longer than this are reported as too long instead of calculated. */
export const LONGEST_PAYOFF_MONTHS = 100 * MONTHS_PER_YEAR;

function requireDebt(balance, annualRate) {
  requireNumber("balance", balance, (value) => toCents(value) > 0, "at least one cent");
  requireNumber("annualRate", annualRate, (value) => value >= 0, "0 or more");
}

/** Interest charged in the first month. A payment must be more than this. */
export function firstMonthInterest(balance, annualRate) {
  requireDebt(balance, annualRate);
  return toDollars(interestFor(toCents(balance), annualRate));
}

/**
 * Pays the same amount every month until the balance is 0. The result is one of:
 *   { status: "paidOff", payments }
 *   { status: "never" }    the payment doesn't cover the interest
 *   { status: "tooLong" }  it would take more than 100 years
 */
export function payOffCard({ balance, annualRate, payment }) {
  requireDebt(balance, annualRate);
  requireNumber("payment", payment, (value) => value > 0, "more than 0");

  // If the first payment doesn't shrink the balance, no later one will.
  if (toCents(payment) <= interestFor(toCents(balance), annualRate)) return { status: "never" };

  const payments = [];
  let balanceCents = toCents(balance);
  for (let month = 1; balanceCents > 0; month += 1) {
    if (month > LONGEST_PAYOFF_MONTHS) return { status: "tooLong" };
    const { balanceLeft, entry } = payOneMonth({
      month,
      balanceCents,
      annualRate,
      paymentCents: toCents(payment),
    });
    payments.push(entry);
    balanceCents = balanceLeft;
  }
  return { status: "paidOff", payments };
}

/**
 * The smallest monthly payment that clears the card within a number of months.
 * Uses the loan payment formula, rounded up so the card is never paid off late.
 */
export function paymentToFinishIn({ balance, annualRate, months }) {
  requireDebt(balance, annualRate);
  requireNumber(
    "months",
    months,
    (value) => Number.isInteger(value) && value >= 1 && value <= LONGEST_PAYOFF_MONTHS,
    `a whole number from 1 to ${LONGEST_PAYOFF_MONTHS}`,
  );

  const monthlyRate = annualRate / MONTHS_PER_YEAR;
  const balanceCents = toCents(balance);
  const exactCents =
    annualRate === 0
      ? balanceCents / months
      : (balanceCents * monthlyRate) / (1 - (1 + monthlyRate) ** -months);

  // Interest is rounded to the cent each month, which can shift the answer by
  // a cent or so. Start just below the formula and take the first that works.
  let paymentCents = Math.max(1, Math.ceil(exactCents) - 2);
  while (!finishesWithin(months, { balance, annualRate, payment: toDollars(paymentCents) })) {
    paymentCents += 1;
  }
  return toDollars(paymentCents);
}

function finishesWithin(months, debt) {
  const result = payOffCard(debt);
  return result.status === "paidOff" && result.payments.length <= months;
}
