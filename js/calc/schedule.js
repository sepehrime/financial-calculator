// What every kind of debt has in common: charging a month's interest, making
// a payment and adding up the results. Balances are whole cents, as a lender
// would count them, so rounding never leaves a stray fraction of a cent.

export const MONTHS_PER_YEAR = 12;

export function requireNumber(name, value, isValid, rule) {
  if (!Number.isFinite(value) || !isValid(value)) {
    throw new RangeError(`${name} must be ${rule}, got ${value}`);
  }
}

export const toCents = (dollars) => Math.round(dollars * 100);
export const toDollars = (cents) => cents / 100;

/** One month's interest on a balance, in whole cents. */
export function interestFor(balanceCents, annualRate) {
  return Math.round((balanceCents * annualRate) / MONTHS_PER_YEAR);
}

/**
 * Charges one month's interest, then takes a payment of at most what is owed.
 * Returns the balance left in cents, and the schedule entry in dollars.
 */
export function payOneMonth({ month, balanceCents, annualRate, paymentCents }) {
  const interest = interestFor(balanceCents, annualRate);
  const payment = Math.min(paymentCents, balanceCents + interest);
  const balanceLeft = balanceCents + interest - payment;

  return {
    balanceLeft,
    entry: {
      month,
      payment: toDollars(payment),
      interest: toDollars(interest),
      principal: toDollars(payment - interest),
      balance: toDollars(balanceLeft),
    },
  };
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
