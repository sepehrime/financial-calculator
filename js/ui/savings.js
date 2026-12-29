// The Savings tab: reads the form, runs the math and shows the result.

import { projectSavings } from "../calc/growth.js";
import { formatMoney } from "./format.js";
import { readMoney, readPercent, readYears } from "./inputs.js";

// Limits catch typing mistakes such as 500% instead of 5%, and keep results
// small enough for JavaScript numbers to stay accurate to the cent.
const FIELDS = {
  startingAmount: (text) => readMoney(text, { max: 10_000_000 }),
  monthlyContribution: (text) => readMoney(text, { max: 100_000 }),
  annualRate: (text) => readPercent(text, { max: 25 }),
  years: (text) => readYears(text, { max: 60 }),
};

function showFieldError(input, message = "") {
  document.getElementById(`${input.id}-error`).textContent = message;
  input.setAttribute("aria-invalid", String(message !== ""));
}

/** All four values, or null if any field needs fixing. */
function readForm(form) {
  const values = {};
  let hasError = false;

  for (const [name, read] of Object.entries(FIELDS)) {
    const input = form.elements[name];
    const { value, error } = read(input.value);
    showFieldError(input, error);
    if (error) hasError = true;
    values[name] = value;
  }

  return hasError ? null : values;
}

function yearRow({ year, moneyPutIn, interest, balance }) {
  const row = document.createElement("tr");
  const heading = document.createElement("th");
  heading.scope = "row";
  heading.textContent = year;
  row.append(heading);

  for (const amount of [moneyPutIn, interest, balance]) {
    const cell = document.createElement("td");
    cell.textContent = formatMoney(amount);
    row.append(cell);
  }
  return row;
}

export function setUpSavings(panel) {
  const form = panel.querySelector("form");
  const results = panel.querySelectorAll("[data-results]");
  const fixInputs = panel.querySelector("[data-fix-inputs]");
  const show = (name, text) => {
    panel.querySelector(`[data-show="${name}"]`).textContent = text;
  };

  function update() {
    const values = readForm(form);

    // Hide old results, so they are never mistaken for the new inputs.
    for (const element of results) element.hidden = values === null;
    fixInputs.hidden = values !== null;
    if (values === null) return;

    const yearly = projectSavings(values);
    const final = yearly.at(-1);

    show("heading", `After ${values.years} ${values.years === 1 ? "year" : "years"}`);
    show("startingAmount", formatMoney(values.startingAmount));
    show("contributions", formatMoney(final.contributions));
    show("interest", formatMoney(final.interest));
    show("balance", formatMoney(final.balance));
    panel.querySelector("tbody").replaceChildren(...yearly.map(yearRow));
  }

  form.addEventListener("input", update);
  form.addEventListener("submit", (event) => event.preventDefault());
  update();
}
