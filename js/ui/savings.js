// The Savings tab.

import { projectSavings } from "../calc/growth.js";
import { moneyRow, setUpCalculator, showText } from "./calculator.js";
import { formatMoney, formatMonths } from "./format.js";
import { readMoney, readPercent, readYears } from "./inputs.js";

// Limits catch typing mistakes such as 500% instead of 5%, and keep results
// small enough for JavaScript numbers to stay accurate to the cent.
const FIELDS = {
  startingAmount: (text) => readMoney(text, { max: 10_000_000 }),
  monthlyContribution: (text) => readMoney(text, { max: 100_000 }),
  annualRate: (text) => readPercent(text, { max: 25 }),
  years: (text) => readYears(text, { max: 60 }),
};

export function setUpSavings(panel) {
  setUpCalculator(panel, FIELDS, (values) => {
    const yearly = projectSavings(values);
    const final = yearly.at(-1);

    showText(panel, "heading", `After ${formatMonths(values.years * 12)}`);
    showText(panel, "startingAmount", formatMoney(values.startingAmount));
    showText(panel, "contributions", formatMoney(final.contributions));
    showText(panel, "interest", formatMoney(final.interest));
    showText(panel, "balance", formatMoney(final.balance));
    panel.querySelector("tbody").replaceChildren(
      ...yearly.map(({ year, moneyPutIn, interest, balance }) =>
        moneyRow(year, [moneyPutIn, interest, balance]),
      ),
    );
  });
}
