// The Retirement tab.

import {
  atFuturePrices,
  monthlySavingsForGoal,
  priceIncrease,
  projectRetirement,
} from "../calc/retirement.js";
import { moneyRow, setUpCalculator, showText } from "./calculator.js";
import { formatMoney, formatMonths } from "./format.js";
import { readAge, readMoney, readPercent } from "./inputs.js";

const FIELDS = {
  currentAge: (text) => readAge(text, { min: 16, max: 80 }),
  retirementAge: (text) => readAge(text, { min: 17, max: 90 }),
  startingAmount: (text) => readMoney(text, { max: 10_000_000 }),
  monthlyContribution: (text) => readMoney(text, { max: 100_000 }),
  annualRate: (text) => readPercent(text, { max: 15 }),
  inflation: (text) => readPercent(text, { max: 15 }),
  goal: (text) => readMoney(text, { min: 1, max: 100_000_000 }),
};

function checkAges({ currentAge, retirementAge }) {
  if (retirementAge > currentAge) return {};
  return { retirementAge: "Enter an age later than your current age." };
}

function describeGoal(values, yearsToGo, needed) {
  const futureGoal = formatMoney(atFuturePrices(values.goal, values.inflation, yearsToGo));
  const target = `At future prices, that goal is ${futureGoal}.`;
  const difference = needed - values.monthlyContribution;

  if (needed === 0) return `${target} What you've already saved could grow to that on its own.`;
  if (difference > 0) return `${target} That's ${formatMoney(difference)} a month more than you add now.`;
  return `${target} What you add now is enough to reach it.`;
}

export function setUpRetirement(panel) {
  function showResults(values) {
    const yearsToGo = values.retirementAge - values.currentAge;
    const yearly = projectRetirement({ ...values, yearsToGo });
    const final = yearly.at(-1);
    const needed = monthlySavingsForGoal({ ...values, yearsToGo });
    const duration = formatMonths(yearsToGo * 12);

    showText(panel, "heading", `At ${values.retirementAge}, in ${duration}`);
    showText(panel, "startingAmount", formatMoney(values.startingAmount));
    showText(panel, "contributions", formatMoney(final.contributions));
    showText(panel, "interest", formatMoney(final.interest));
    showText(panel, "balance", formatMoney(final.balance));

    showText(panel, "todaysMoney", formatMoney(final.todaysMoney));
    showText(
      panel,
      "priceIncrease",
      `By then, something that costs $1.00 today would cost ${formatMoney(priceIncrease(values.inflation, yearsToGo))}.`,
    );

    showText(panel, "goalHeading", `To have ${formatMoney(values.goal)} in today's money, save each month`);
    showText(panel, "goalPayment", formatMoney(needed));
    showText(panel, "goalDetails", describeGoal(values, yearsToGo, needed));

    panel.querySelector("tbody").replaceChildren(
      ...yearly.map(({ age, moneyPutIn, balance, todaysMoney }) =>
        moneyRow(age, [moneyPutIn, balance, todaysMoney]),
      ),
    );
  }

  setUpCalculator(panel, FIELDS, showResults, checkAges);
}
