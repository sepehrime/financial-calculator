// Turns numbers into text for display. Rounding happens here and nowhere else.

const moneyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  signDisplay: "negative", // avoids "-$0.00" when a tiny negative rounds to zero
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

/** Takes a decimal rate: 0.065 becomes "6.5%" */
export function formatPercent(decimalRate) {
  requireNumber(decimalRate);
  return percentFormat.format(decimalRate);
}
