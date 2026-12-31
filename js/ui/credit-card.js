// The Credit card tab.

import { firstMonthInterest, payOffCard, paymentToFinishIn } from "../calc/credit-card.js";
import { totalSchedule } from "../calc/schedule.js";
import { setUpCalculator, showText } from "./calculator.js";
import { formatMoney, formatMonths } from "./format.js";
import { readMoney, readMonths, readPercent } from "./inputs.js";

const FIELDS = {
  balance: (text) => readMoney(text, { min: 1, max: 1_000_000 }),
  annualRate: (text) => readPercent(text, { max: 60 }),
  firstPayment: (text) => readMoney(text, { min: 1, max: 1_000_000 }),
  secondPayment: (text) => readMoney(text, { min: 1, max: 1_000_000 }),
  goalMonths: (text) => readMonths(text, { max: 360 }),
};

/** The outcome of one payment amount, with totals if the card gets paid off. */
function tryPayment({ balance, annualRate }, payment) {
  const result = payOffCard({ balance, annualRate, payment });
  const totals = result.status === "paidOff" ? totalSchedule(result.payments) : null;
  return { payment, status: result.status, totals };
}

function showColumn(panel, name, { payment, status, totals }) {
  const noTotal = status === "never" ? "No limit" : "Not calculated";
  const noTime = status === "never" ? "Never" : "Over 100 years";

  showText(panel, `${name}Payment`, formatMoney(payment));
  showText(panel, `${name}Time`, totals ? formatMonths(totals.months) : noTime);
  showText(panel, `${name}Interest`, totals ? formatMoney(totals.interest) : noTotal);
  showText(panel, `${name}TotalPaid`, totals ? formatMoney(totals.totalPaid) : noTotal);
}

function describeDifference(first, second) {
  if (!first.totals || !second.totals || first.payment === second.payment) return "";

  const [lower, higher] = first.payment < second.payment ? [first, second] : [second, first];
  const monthsSaved = lower.totals.months - higher.totals.months;
  const interestSaved = formatMoney(lower.totals.interest - higher.totals.interest);
  const sooner = monthsSaved > 0 ? `clears the card ${formatMonths(monthsSaved)} sooner and ` : "";
  return `Paying ${formatMoney(higher.payment)} instead of ${formatMoney(lower.payment)} ${sooner}saves ${interestSaved} in interest.`;
}

function warningsFor({ balance, annualRate }, outcomes) {
  const interest = formatMoney(firstMonthInterest(balance, annualRate));
  const messages = outcomes.flatMap(({ payment, status }) => {
    if (status === "never") {
      return `At ${formatMoney(payment)} a month, this card is never paid off. Interest alone is ${interest} in the first month, so you need to pay more than that.`;
    }
    if (status === "tooLong") {
      return `At ${formatMoney(payment)} a month, this card would take more than 100 years to pay off. Try a larger payment.`;
    }
    return [];
  });
  return [...new Set(messages)]; // both payments may be the same
}

function warningElement(message) {
  const element = document.createElement("p");
  element.className = "warning";
  element.textContent = message;
  return element;
}

/** The month a goal ends, such as "December 2028". */
function monthFromNow(months) {
  const today = new Date();
  const date = new Date(today.getFullYear(), today.getMonth() + months, 1);
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function showGoal(panel, { balance, annualRate, goalMonths }) {
  const payment = paymentToFinishIn({ balance, annualRate, months: goalMonths });
  const { totals } = tryPayment({ balance, annualRate }, payment);

  showText(panel, "goalHeading", `To be debt-free in ${formatMonths(goalMonths)}, pay each month`);
  showText(panel, "goalPayment", formatMoney(payment));
  showText(
    panel,
    "goalDetails",
    `That clears the card by ${monthFromNow(goalMonths)} and costs ${formatMoney(totals.interest)} in interest.`,
  );
}

export function setUpCreditCard(panel) {
  setUpCalculator(panel, FIELDS, (values) => {
    const first = tryPayment(values, values.firstPayment);
    const second = tryPayment(values, values.secondPayment);

    showColumn(panel, "first", first);
    showColumn(panel, "second", second);
    showText(panel, "takeaway", describeDifference(first, second));
    panel
      .querySelector("[data-warnings]")
      .replaceChildren(...warningsFor(values, [first, second]).map(warningElement));
    showGoal(panel, values);
  });
}
