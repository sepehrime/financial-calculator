// Fixed-rate loans. Pure math: numbers in, numbers out.
// Rates are decimals (0.06, not 6). Schedules count whole cents, as a lender
// would, so rounding never leaves a stray fraction of a cent behind.

const MONTHS_PER_YEAR = 12;

function requireNumber(name, value, isValid, rule) {
  if (!Number.isFinite(value) || !isValid(value)) {
    throw new RangeError(`${name} must be ${rule}, got ${value}`);
  }
}

function requireLoan(amount, annualRate, years) {
  requireNumber("amount", amount, (value) => value > 0, "more than 0");
  requireNumber("annualRate", annualRate, (value) => value >= 0, "0 or more");
  requireNumber("years", years, (value) => Number.isInteger(value) && value >= 1, "a whole number of 1 or more");
}

const toCents = (dollars) => Math.round(dollars * 100);
const toDollars = (cents) => cents / 100;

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
  let balance = toCents(amount);

  // The last month always clears the balance, so this loop cannot run forever.
  for (let month = 1; balance > 0; month += 1) {
    const interest = Math.round((balance * annualRate) / MONTHS_PER_YEAR);
    const amountOwed = balance + interest;
    const payment = month === lastMonth ? amountOwed : Math.min(regularCents, amountOwed);
    balance = amountOwed - payment;

    payments.push({
      month,
      payment: toDollars(payment),
      interest: toDollars(interest),
      principal: toDollars(payment - interest),
      balance: toDollars(balance),
    });
  }
  return payments;
}

/** Adds up one column in cents, to avoid tiny decimal errors. */
function sumOf(payments, column) {
  return toDollars(payments.reduce((total, entry) => total + toCents(entry[column]), 0));
}

/** Months, interest and total paid over a whole schedule. */
export function totalSchedule(payments) {
  return {
    months: payments.length,
    interest: sumOf(payments, "interest"),
    totalPaid: sumOf(payments, "payment"),
  };
}

/** Groups a schedule into years, with the balance left at the end of each. */
export function summarizeByYear(payments) {
  const yearly = [];
  for (let start = 0; start < payments.length; start += MONTHS_PER_YEAR) {
    const months = payments.slice(start, start + MONTHS_PER_YEAR);
    yearly.push({
      year: yearly.length + 1,
      interest: sumOf(months, "interest"),
      principal: sumOf(months, "principal"),
      balance: months.at(-1).balance,
    });
  }
  return yearly;
}
