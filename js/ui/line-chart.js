// A line chart of money over time, drawn as SVG without any library.
// Values are listed by month: index 0 is today, index 12 is after one year.

import { formatMoney, formatMoneyShort, formatMonths } from "./format.js";

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const HEIGHT = 280;
const MARGIN = { top: 12, right: 16, bottom: 48, left: 60 };

/** Round numbers from 0 up to at least `max`, such as 0, 50, 100, 150, 200. */
export function moneyTicks(max, targetCount = 4) {
  if (!(max > 0)) return [0];
  const roughStep = max / targetCount;
  const powerOfTen = 10 ** Math.floor(Math.log10(roughStep));
  const step = [1, 2, 2.5, 5, 10].map((size) => size * powerOfTen).find((size) => size >= roughStep);
  const count = Math.ceil(max / step);
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}

/** Where to mark the time axis: in months for short loans, otherwise in years. */
export function timeTicks(totalMonths, maxCount = 6) {
  const unit = totalMonths <= 24 ? "month" : "year";
  const monthsPerUnit = unit === "month" ? 1 : 12;
  const units = Math.floor(totalMonths / monthsPerUnit);
  const step = [1, 2, 3, 5, 6, 10, 20].find((size) => units / size <= maxCount) ?? units;

  const ticks = [];
  for (let value = 0; value <= units; value += step) {
    ticks.push({ month: value * monthsPerUnit, label: String(value) });
  }
  return { unit, ticks };
}

function svgElement(name, attributes, text) {
  const element = document.createElementNS(SVG_NAMESPACE, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  if (text !== undefined) element.textContent = text;
  return element;
}

function labelWithKey(className, text) {
  const item = document.createElement("div");
  const key = document.createElement("span");
  key.className = `chart-key ${className}`;
  item.append(key, text);
  return item;
}

/**
 * Prepares a chart inside `container` and returns a draw function:
 * draw({ description, series: [{ name, className, values }] })
 */
export function createLineChart(container) {
  const legend = document.createElement("div");
  legend.className = "chart-legend";
  const plot = document.createElement("div");
  plot.className = "chart-plot";
  plot.tabIndex = 0;
  plot.setAttribute("role", "group");
  const svg = svgElement("svg", { "aria-hidden": "true", height: HEIGHT });
  const tooltip = document.createElement("div");
  tooltip.className = "chart-tooltip";
  tooltip.setAttribute("role", "status");
  tooltip.hidden = true;
  plot.append(svg, tooltip);
  container.append(legend, plot);

  let series = [];
  let selectedMonth = null;
  let marker = null;
  let scale = null;

  const lastMonth = () => Math.max(...series.map(({ values }) => values.length - 1));

  function render() {
    const width = plot.clientWidth;
    if (width === 0 || series.length === 0) return; // the tab is closed

    const months = lastMonth();
    const yTicks = moneyTicks(Math.max(...series.flatMap(({ values }) => values)));
    const right = width - MARGIN.right;
    const bottom = HEIGHT - MARGIN.bottom;
    const x = (month) => MARGIN.left + (month / months) * (right - MARGIN.left);
    const y = (amount) => bottom - (amount / yTicks.at(-1)) * (bottom - MARGIN.top);
    scale = { x, y, months, width };

    svg.setAttribute("width", width);
    svg.replaceChildren();

    for (const amount of yTicks) {
      svg.append(
        svgElement("line", { class: "chart-grid", x1: MARGIN.left, x2: right, y1: y(amount), y2: y(amount) }),
        svgElement("text", { x: MARGIN.left - 8, y: y(amount), dy: "0.35em", "text-anchor": "end" }, formatMoneyShort(amount)),
      );
    }

    const { unit, ticks } = timeTicks(months);
    for (const { month, label } of ticks) {
      svg.append(svgElement("text", { x: x(month), y: bottom + 20, "text-anchor": "middle" }, label));
    }
    svg.append(
      svgElement("text", { x: (MARGIN.left + right) / 2, y: HEIGHT - 6, "text-anchor": "middle" }, unit === "month" ? "Months from now" : "Years from now"),
    );

    for (const { className, values } of series) {
      const points = values.map((amount, month) => `${x(month).toFixed(1)},${y(amount).toFixed(1)}`);
      svg.append(svgElement("polyline", { class: `chart-line ${className}`, points: points.join(" ") }));
    }

    marker = svgElement("g", {});
    svg.append(marker);
    showMonth(selectedMonth);
  }

  function showMonth(month) {
    selectedMonth = month;
    tooltip.hidden = month === null;
    marker.replaceChildren();
    if (month === null) return;

    const { x, y, width } = scale;
    marker.append(svgElement("line", { class: "chart-crosshair", x1: x(month), x2: x(month), y1: MARGIN.top, y2: HEIGHT - MARGIN.bottom }));

    const heading = document.createElement("strong");
    heading.textContent = month === 0 ? "Today" : `After ${formatMonths(month)}`;
    tooltip.replaceChildren(heading);

    for (const { name, className, values } of series) {
      const amount = values[month] ?? 0; // a finished loan stays at zero
      marker.append(svgElement("circle", { class: `chart-dot ${className}`, cx: x(month), cy: y(amount), r: 5 }));
      tooltip.append(labelWithKey(className, `${formatMoney(amount)} ${name}`));
    }

    // Sit beside the crosshair, on whichever side has room. On a narrow screen
    // neither side may, so sit above the chart instead of covering the points.
    const gap = 12;
    const boxWidth = tooltip.offsetWidth;
    const onRight = x(month) + gap;
    const onLeft = x(month) - gap - boxWidth;
    const fitsBeside = onRight + boxWidth <= width || onLeft >= 0;
    tooltip.classList.toggle("above", !fitsBeside);
    if (!fitsBeside) tooltip.style.left = "0";
    else tooltip.style.left = `${onRight + boxWidth <= width ? onRight : onLeft}px`;
  }

  function monthAt(event) {
    const { months, width } = scale;
    const plotWidth = width - MARGIN.left - MARGIN.right;
    const position = event.clientX - plot.getBoundingClientRect().left - MARGIN.left;
    return Math.min(months, Math.max(0, Math.round((position / plotWidth) * months)));
  }

  function moveWithKeyboard(event) {
    const step = scale.months <= 24 ? 1 : 12;
    const current = selectedMonth ?? 0;
    const target = {
      ArrowRight: Math.min(scale.months, current + step),
      ArrowLeft: Math.max(0, current - step),
      Home: 0,
      End: scale.months,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    showMonth(target);
  }

  plot.addEventListener("pointermove", (event) => showMonth(monthAt(event)));
  plot.addEventListener("pointerdown", (event) => showMonth(monthAt(event)));
  plot.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") showMonth(null); // a tap stays visible
  });
  plot.addEventListener("keydown", moveWithKeyboard);
  plot.addEventListener("blur", () => showMonth(null));

  // Redraws when the tab opens or the screen size changes.
  new ResizeObserver(render).observe(plot);

  return function draw({ description, series: newSeries }) {
    series = newSeries;
    selectedMonth = null;
    plot.setAttribute("aria-label", description);
    legend.replaceChildren(...series.map(({ name, className }) => labelWithKey(className, name[0].toUpperCase() + name.slice(1))));
    legend.hidden = series.length < 2;
    render();
  };
}
