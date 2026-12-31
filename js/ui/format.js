// Turns numbers into text for display. Rounding happens here and nowhere else.

const moneyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  signDisplay: "negative", // avoids "-$0.00" when a tiny negative rounds to zero
});

const shortMoneyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  minimumFractionDigits: 0, // without this, some versions show "$0.0"
  maximumFractionDigits: 1,
});

const percentFormat = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 2,
  signDisplay: "negative",
});

// Stops a broken calculation from reaching the page as "$NaN".
function requireNumber(value) {
  if (!Number.isFinite(value)) {
    throw new TypeError(`Expected a number to format, got ${value}`);
  }
}

/** 1199.1 becomes "$1,199.10" */
export function formatMoney(amount) {
  requireNumber(amount);
  return moneyFormat.format(amount);
}

/** For chart axes, where space is tight: 150000 becomes "$150K" */
export function formatMoneyShort(amount) {
  requireNumber(amount);
  return shortMoneyFormat.format(amount);
}

/** Takes a decimal rate: 0.065 becomes "6.5%" */
export function formatPercent(decimalRate) {
  requireNumber(decimalRate);
  return percentFormat.format(decimalRate);
}

/** A length of time: 27 becomes "2 years 3 months" */
export function formatMonths(totalMonths) {
  requireNumber(totalMonths);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? "year" : "years"}`);
  if (months > 0 || years === 0) parts.push(`${months} ${months === 1 ? "month" : "months"}`);
  return parts.join(" ");
}
