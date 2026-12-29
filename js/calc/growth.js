// Compound growth. Pure math: numbers in, numbers out, no rounding.
// Rates are decimals (0.05, not 5). Interest compounds monthly.

const MONTHS_PER_YEAR = 12;

function requireZeroOrMore(name, value) {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a number of 0 or more, got ${value}`);
  }
}

/** How many times larger one dollar becomes: (1 + monthly rate) ^ months */
function growthFactor(annualRate, years) {
  return (1 + annualRate / MONTHS_PER_YEAR) ** (years * MONTHS_PER_YEAR);
}

/** Compound interest formula: a single amount left to grow. */
export function growStartingAmount(startingAmount, annualRate, years) {
  requireZeroOrMore("startingAmount", startingAmount);
  requireZeroOrMore("annualRate", annualRate);
  requireZeroOrMore("years", years);

  return startingAmount * growthFactor(annualRate, years);
}

/**
 * Future value of an ordinary annuity: the same amount added at the end of
 * every month. Later contributions have less time to earn interest.
 */
export function growContributions(monthlyContribution, annualRate, years) {
  requireZeroOrMore("monthlyContribution", monthlyContribution);
  requireZeroOrMore("annualRate", annualRate);
  requireZeroOrMore("years", years);

  // The formula divides by the rate, so 0% is simply the money put in.
  if (annualRate === 0) return monthlyContribution * years * MONTHS_PER_YEAR;

  const monthlyRate = annualRate / MONTHS_PER_YEAR;
  return (monthlyContribution * (growthFactor(annualRate, years) - 1)) / monthlyRate;
}

/** Totals at the end of one year. */
function savingsAfter(years, { startingAmount, monthlyContribution, annualRate }) {
  const contributions = monthlyContribution * years * MONTHS_PER_YEAR;
  const moneyPutIn = startingAmount + contributions;
  const balance =
    growStartingAmount(startingAmount, annualRate, years) +
    growContributions(monthlyContribution, annualRate, years);

  return { year: years, contributions, moneyPutIn, interest: balance - moneyPutIn, balance };
}

/** One entry per year, each with running totals. The last one is the final result. */
export function projectSavings({ startingAmount, monthlyContribution, annualRate, years }) {
  if (!Number.isInteger(years) || years < 1) {
    throw new RangeError(`years must be a whole number of 1 or more, got ${years}`);
  }

  return Array.from({ length: years }, (_, index) =>
    savingsAfter(index + 1, { startingAmount, monthlyContribution, annualRate }),
  );
}
