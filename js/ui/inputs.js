// Turns what someone typed into a number, or explains how to fix it.
// Each function returns { value } or { error }.

import { formatMoney } from "./format.js";

// Commas are only accepted where they group thousands, so "1,50" is
// questioned instead of quietly becoming 150.
const PLAIN_NUMBER = /^(\d+(\.\d*)?|\.\d+)$/;
const NUMBER_WITH_COMMAS = /^\d{1,3}(,\d{3})+(\.\d*)?$/;

/** The number in the text, or null if it isn't one. */
export function parseNumber(text) {
  const trimmed = text.trim();
  if (PLAIN_NUMBER.test(trimmed)) return Number(trimmed);
  if (NUMBER_WITH_COMMAS.test(trimmed)) return Number(trimmed.replaceAll(",", ""));
  return null;
}

/** An amount in dollars and cents, between a minimum (0 unless given) and a maximum. */
export function readMoney(text, { min = 0, max }) {
  const value = parseNumber(text.trim().replace(/^\$/, ""));
  if (value === null) {
    const zeroHint = min === 0 ? " Use 0 for none." : "";
    return { error: `Enter an amount like 2500 or 2,500.00.${zeroHint}` };
  }
  if (value < min) return { error: `Enter ${formatMoney(min)} or more.` };
  if (value > max) return { error: `Enter ${formatMoney(max)} or less.` };
  return { value: Math.round(value * 100) / 100 };
}

/** A percentage as typed (6), returned as a decimal (0.06). */
export function readPercent(text, { max }) {
  const value = parseNumber(text.trim().replace(/%$/, ""));
  if (value === null) return { error: "Enter a percentage like 5 or 4.25." };
  if (value > max) return { error: `Enter ${max}% or less.` };
  return { value: value / 100 };
}

function readWholeNumber(text, { max, unit }) {
  const value = parseNumber(text);
  if (value === null || !Number.isInteger(value) || value < 1 || value > max) {
    return { error: `Enter a whole number of ${unit} from 1 to ${max}.` };
  }
  return { value };
}

/** A whole number of years, from 1 up to a maximum. */
export function readYears(text, { max }) {
  return readWholeNumber(text, { max, unit: "years" });
}

/** A whole number of months, from 1 up to a maximum. */
export function readMonths(text, { max }) {
  return readWholeNumber(text, { max, unit: "months" });
}

/** An age in whole years, between a minimum and a maximum. */
export function readAge(text, { min, max }) {
  const value = parseNumber(text);
  if (value === null || !Number.isInteger(value) || value < min || value > max) {
    return { error: `Enter an age from ${min} to ${max}, in whole years.` };
  }
  return { value };
}
