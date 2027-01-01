// Retirement savings and inflation. Pure math: numbers in, numbers out.
// Rates are decimals (0.03, not 3). Savings grow monthly, as in growth.js.
// Prices rise once a year, which is how inflation is normally quoted.

import { growContributions, growStartingAmount, projectSavings } from "./growth.js";

function requireZeroOrMore(name, value) {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a number of 0 or more, got ${value}`);
  }
}

/** How many times higher prices will be: (1 + inflation) ^ years */
export function priceIncrease(inflation, years) {
  requireZeroOrMore("inflation", inflation);
  requireZeroOrMore("years", years);
  return (1 + inflation) ** years;
}

/** Present value: what a future amount would buy at today's prices. */
export function inTodaysMoney(futureAmount, inflation, years) {
  requireZeroOrMore("futureAmount", futureAmount);
  return futureAmount / priceIncrease(inflation, years);
}

/** The reverse: the future amount that buys what this buys today. */
export function atFuturePrices(todaysAmount, inflation, years) {
  requireZeroOrMore("todaysAmount", todaysAmount);
  return todaysAmount * priceIncrease(inflation, years);
}

/** One entry per year until retirement, each with the balance in today's money. */
export function projectRetirement({ currentAge, yearsToGo, inflation, ...savings }) {
  requireZeroOrMore("currentAge", currentAge);

  return projectSavings({ ...savings, years: yearsToGo }).map((entry) => ({
    ...entry,
    age: currentAge + entry.year,
    todaysMoney: inTodaysMoney(entry.balance, inflation, entry.year),
  }));
}

/**
 * The monthly saving that reaches a goal given in today's money. Existing
 * savings grow first, and monthly additions cover the rest. Rounded up to the
 * cent so the goal is never missed; 0 if existing savings are already enough.
 */
export function monthlySavingsForGoal({ goal, startingAmount, annualRate, inflation, yearsToGo }) {
  if (!Number.isInteger(yearsToGo) || yearsToGo < 1) {
    throw new RangeError(`yearsToGo must be a whole number of 1 or more, got ${yearsToGo}`);
  }

  const target = atFuturePrices(goal, inflation, yearsToGo);
  const stillNeeded = target - growStartingAmount(startingAmount, annualRate, yearsToGo);
  if (stillNeeded <= 0) return 0;

  const grownFromOneDollar = growContributions(1, annualRate, yearsToGo);
  return Math.ceil((stillNeeded / grownFromOneDollar) * 100) / 100;
}
