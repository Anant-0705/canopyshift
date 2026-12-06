import assert from "node:assert/strict";
import { convertMonthlySavings, formatCurrency } from "../src/lib/carbon/currency";

assert.equal(convertMonthlySavings(10, "USD"), 10);
assert.equal(convertMonthlySavings(10, "INR"), 850);
assert.equal(formatCurrency(1250, "USD"), "$1,250");
assert.equal(formatCurrency(4250, "INR"), "₹4,250");
console.log("PASS tests/currency.test.ts");
