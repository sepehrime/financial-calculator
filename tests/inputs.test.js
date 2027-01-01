import assert from "node:assert/strict";
import { test } from "node:test";
import { parseNumber, readAge, readMoney, readMonths, readPercent, readYears } from "../js/ui/inputs.js";

test("numbers can have decimals, spaces around them and thousands commas", () => {
  assert.equal(parseNumber(" 2500 "), 2500);
  assert.equal(parseNumber("1,234,567.89"), 1234567.89);
  assert.equal(parseNumber(".5"), 0.5);
  assert.equal(parseNumber("5."), 5);
});

test("anything unclear is not treated as a number", () => {
  for (const text of ["", " ", "abc", "-5", "1,50", "1.2.3", "1e5", "."]) {
    assert.equal(parseNumber(text), null, `"${text}"`);
  }
});

test("money accepts a dollar sign, rounds to cents and has a maximum", () => {
  assert.deepEqual(readMoney("$1,500.255", { max: 2000 }), { value: 1500.26 });
  assert.deepEqual(readMoney("0", { max: 2000 }), { value: 0 });
  assert.match(readMoney("2001", { max: 2000 }).error, /\$2,000\.00 or less/);
  assert.ok(readMoney("", { max: 2000 }).error);
});

test("money can have a minimum", () => {
  assert.match(readMoney("99", { min: 100, max: 2000 }).error, /\$100\.00 or more/);
  assert.deepEqual(readMoney("100", { min: 100, max: 2000 }), { value: 100 });
  assert.doesNotMatch(readMoney("", { min: 100, max: 2000 }).error, /Use 0/);
});

test("percentages become decimals", () => {
  assert.deepEqual(readPercent("5", { max: 50 }), { value: 0.05 });
  assert.deepEqual(readPercent("5%", { max: 50 }), { value: 0.05 });
  assert.deepEqual(readPercent("0", { max: 50 }), { value: 0 });
  assert.match(readPercent("500", { max: 50 }).error, /50% or less/);
});

test("years must be whole and within the limit", () => {
  assert.deepEqual(readYears("10", { max: 60 }), { value: 10 });
  for (const text of ["0", "2.5", "61", "", "ten"]) {
    assert.match(readYears(text, { max: 60 }).error, /1 to 60/);
  }
});

test("months must be whole and within the limit", () => {
  assert.deepEqual(readMonths("24", { max: 360 }), { value: 24 });
  for (const text of ["0", "1.5", "361", ""]) {
    assert.match(readMonths(text, { max: 360 }).error, /months from 1 to 360/);
  }
});

test("ages must be whole and within the limits", () => {
  assert.deepEqual(readAge("35", { min: 16, max: 80 }), { value: 35 });
  for (const text of ["15", "81", "35.5", ""]) {
    assert.match(readAge(text, { min: 16, max: 80 }).error, /from 16 to 80/);
  }
});
