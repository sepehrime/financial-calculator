// The Loans tab.

import { buildSchedule, monthlyPayment, summarizeByYear, totalSchedule } from "../calc/loan.js";
import { moneyRow, setUpCalculator, showText } from "./calculator.js";
import { formatMoney, formatMonths } from "./format.js";
import { readMoney, readPercent, readYears } from "./inputs.js";

const FIELDS = {
  amount: (text) => readMoney(text, { min: 100, max: 100_000_000 }),
  annualRate: (text) => readPercent(text, { max: 40 }),
  years: (text) => readYears(text, { max: 50 }),
  extraPayment: (text) => readMoney(text, { max: 1_000_000 }),
};

function describeSavings(extraPayment, original, withExtra) {
  if (extraPayment === 0) return "Add an extra monthly payment to see what it saves.";

  const monthsSaved = original.months - withExtra.months;
  const interestSaved = formatMoney(original.interest - withExtra.interest);
  const extra = formatMoney(extraPayment);
  if (monthsSaved === 0) return `Paying ${extra} extra each month saves ${interestSaved} in interest.`;
  return `Paying ${extra} extra each month clears the loan ${formatMonths(monthsSaved)} sooner and saves ${interestSaved} in interest.`;
}

function scheduleRows(payments, view) {
  if (view === "month") {
    return payments.map(({ month, interest, principal, balance }) =>
      moneyRow(month, [interest, principal, balance]),
    );
  }
  return summarizeByYear(payments).map(({ year, interest, principal, balance }) =>
    moneyRow(year, [interest, principal, balance]),
  );
}

export function setUpLoans(panel) {
  const viewSelect = panel.querySelector("[data-schedule-view]");
  let payments = [];

  function showSchedule() {
    showText(panel, "periodHeading", viewSelect.value === "month" ? "Month" : "Year");
    panel.querySelector("tbody").replaceChildren(...scheduleRows(payments, viewSelect.value));
  }

  setUpCalculator(panel, FIELDS, (values) => {
    const required = monthlyPayment(values.amount, values.annualRate, values.years);
    const original = totalSchedule(buildSchedule({ ...values, extraPayment: 0 }));
    payments = buildSchedule(values);
    const totals = totalSchedule(payments);

    showText(panel, "payment", formatMoney(required));
    showText(panel, "amount", formatMoney(values.amount));
    showText(panel, "interest", formatMoney(totals.interest));
    showText(panel, "totalPaid", formatMoney(totals.totalPaid));
    showText(panel, "payoffTime", `Paid off in ${formatMonths(totals.months)}.`);
    showText(panel, "extraSavings", describeSavings(values.extraPayment, original, totals));
    showText(panel, "lastPayment", formatMoney(payments.at(-1).payment));
    showSchedule();
  });

  viewSelect.addEventListener("change", showSchedule);
}
