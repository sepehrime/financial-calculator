// Fixed-rate loans. Pure math: numbers in, numbers out.
// Rates are decimals (0.06, not 6).

import { MONTHS_PER_YEAR, payOneMonth, requireNumber, toCents, toDollars } from "./schedule.js";

function requireLoan(amount, annualRate, years) {
  requireNumber("amount", amount, (value) => value > 0, "more than 0");
  requireNumber("annualRate", annualRate, (value) => value >= 0, "0 or more");
  requireNumber("years", years, (value) => Number.isInteger(value) && value >= 1, "a whole number of 1 or more");
}

/**
 * Loan payment (amortization) formula: the equal monthly payment that brings
 * the balance to zero on the last month. Rounded to the cent.
 */
export function monthlyPayment(amount, annualRate, years) {
  requireLoan(amount, annualRate, years);
  const months = years * MONTHS_PER_YEAR;

  // The formula divides by zero at 0%, where the loan is simply split evenly.
  if (annualRate === 0) return toDollars(toCents(amount / months));

  const monthlyRate = annualRate / MONTHS_PER_YEAR;
  const payment = (amount * monthlyRate) / (1 - (1 + monthlyRate) ** -months);
  return toDollars(toCents(payment));
}

/**
 * Every payment until the balance is exactly 0. Any extra goes straight to
 * the balance, so the loan ends early.
 */
export function buildSchedule({ amount, annualRate, years, extraPayment = 0 }) {
  requireLoan(amount, annualRate, years);
  requireNumber("extraPayment", extraPayment, (value) => value >= 0, "0 or more");

  const lastMonth = years * MONTHS_PER_YEAR;
  const regularCents = toCents(monthlyPayment(amount, annualRate, years)) + toCents(extraPayment);
  const payments = [];
  let balanceCents = toCents(amount);

  // The last month always clears the balance, so this loop cannot run forever.
  for (let month = 1; balanceCents > 0; month += 1) {
    const paymentCents = month === lastMonth ? Infinity : regularCents;
    const { balanceLeft, entry } = payOneMonth({ month, balanceCents, annualRate, paymentCents });
    payments.push(entry);
    balanceCents = balanceLeft;
  }
  return payments;
}
