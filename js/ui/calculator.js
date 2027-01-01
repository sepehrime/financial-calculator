// What every calculator tab has in common: check the form, then show results.

import { formatMoney } from "./format.js";

function showFieldError(input, message = "") {
  document.getElementById(`${input.id}-error`).textContent = message;
  input.setAttribute("aria-invalid", String(message !== ""));
}

/** All the form's values, or null if any field needs fixing. */
function readForm(form, fields, checkTogether) {
  const values = {};
  let hasError = false;

  for (const [name, read] of Object.entries(fields)) {
    const input = form.elements[name];
    const { value, error } = read(input.value);
    showFieldError(input, error);
    if (error) hasError = true;
    values[name] = value;
  }

  if (hasError) return null;

  // Each field is fine by itself. Now check the ones that depend on each other.
  const errors = Object.entries(checkTogether(values));
  for (const [name, message] of errors) showFieldError(form.elements[name], message);
  return errors.length > 0 ? null : values;
}

/** Puts text into the element marked data-show="name". */
export function showText(panel, name, text) {
  panel.querySelector(`[data-show="${name}"]`).textContent = text;
}

/** A table row: a label, then amounts of money. */
export function moneyRow(label, amounts) {
  const row = document.createElement("tr");
  const heading = document.createElement("th");
  heading.scope = "row";
  heading.textContent = label;
  row.append(heading);

  for (const amount of amounts) {
    const cell = document.createElement("td");
    cell.textContent = formatMoney(amount);
    row.append(cell);
  }
  return row;
}

/**
 * Runs showResults(values) now and after every change.
 * `fields` maps each input's name to the function that reads it.
 * `checkTogether(values)` can return errors, by input name, for fields that
 * only make sense in combination.
 */
export function setUpCalculator(panel, fields, showResults, checkTogether = () => ({})) {
  const form = panel.querySelector("form");
  const results = panel.querySelectorAll("[data-results]");
  const fixInputs = panel.querySelector("[data-fix-inputs]");

  function update() {
    const values = readForm(form, fields, checkTogether);

    // Hide old results, so they are never mistaken for the new inputs.
    for (const element of results) element.hidden = values === null;
    fixInputs.hidden = values !== null;
    if (values !== null) showResults(values);
  }

  form.addEventListener("input", update);
  form.addEventListener("submit", (event) => event.preventDefault());
  update();
}
