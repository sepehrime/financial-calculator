import assert from "node:assert/strict";
import { test } from "node:test";
import { nextTabIndex } from "../js/ui/tabs.js";

test("arrow keys move one tab and wrap around at the ends", () => {
  assert.equal(nextTabIndex("ArrowRight", 0, 4), 1);
  assert.equal(nextTabIndex("ArrowRight", 3, 4), 0);
  assert.equal(nextTabIndex("ArrowLeft", 2, 4), 1);
  assert.equal(nextTabIndex("ArrowLeft", 0, 4), 3);
});

test("Home and End jump to the first and last tab", () => {
  assert.equal(nextTabIndex("Home", 2, 4), 0);
  assert.equal(nextTabIndex("End", 1, 4), 3);
});

test("other keys do nothing", () => {
  assert.equal(nextTabIndex("Enter", 1, 4), null);
});
