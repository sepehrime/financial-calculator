// The Loans tab.

import { buildSchedule, monthlyPayment } from "../calc/loan.js";
import { summarizeByYear, totalSchedule } from "../calc/schedule.js";
import { moneyRow, setUpCalculator, showText } from "./calculator.js";
import { formatMoney, formatMonths } from "./format.js";
import { createLineChart } from "./line-chart.js";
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

/** The balance today, then after each payment. */
const balances = (amount, payments) => [amount, ...payments.map((entry) => entry.balance)];

function chartFor({ amount, extraPayment }, originalPayments, payments) {
  const duration = formatMonths(payments.length);
  if (extraPayment === 0) {
    return {
      description: `Line chart of the loan balance, falling from ${formatMoney(amount)} to zero in ${duration}. Use the arrow keys to read values.`,
      series: [{ name: "left to pay", className: "chart-main", values: balances(amount, payments) }],
    };
  }
  return {
    description: `Line chart of the loan balance. With the extra payment it reaches zero in ${duration}, compared with ${formatMonths(originalPayments.length)} without it. Use the arrow keys to read values.`,
    series: [
      { name: "with extra payments", className: "chart-main", values: balances(amount, payments) },
      { name: "without extra", className: "chart-comparison", values: balances(amount, originalPayments) },
    ],
  };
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
  const drawChart = createLineChart(panel.querySelector("[data-chart]"));
  let payments = [];

  function showSchedule() {
    showText(panel, "periodHeading", viewSelect.value === "month" ? "Month" : "Year");
    panel.querySelector("tbody").replaceChildren(...scheduleRows(payments, viewSelect.value));
  }

  setUpCalculator(panel, FIELDS, (values) => {
    const required = monthlyPayment(values.amount, values.annualRate, values.years);
    const originalPayments = buildSchedule({ ...values, extraPayment: 0 });
    const original = totalSchedule(originalPayments);
    payments = buildSchedule(values);
    const totals = totalSchedule(payments);

    showText(panel, "payment", formatMoney(required));
    showText(panel, "amount", formatMoney(values.amount));
    showText(panel, "interest", formatMoney(totals.interest));
    showText(panel, "totalPaid", formatMoney(totals.totalPaid));
    showText(panel, "payoffTime", `Paid off in ${formatMonths(totals.months)}.`);
    showText(panel, "extraSavings", describeSavings(values.extraPayment, original, totals));
    showText(panel, "lastPayment", formatMoney(payments.at(-1).payment));
    drawChart(chartFor(values, originalPayments, payments));
    showSchedule();
  });

  viewSelect.addEventListener("change", showSchedule);
}
