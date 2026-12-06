import assert from "node:assert/strict";
import { calculateCarbonImpact } from "../src/lib/carbon/calculator";

const defaults = calculateCarbonImpact(["led-ac-shift", "transit-bike", "cold-laundry", "repair-over-buy"], "USD");
assert.equal(defaults.annualCo2Kg, 250);
assert.equal(defaults.monthlySavingsUsd, 77);
assert.equal(defaults.monthlySavingsFormatted, "$77");
assert.ok(defaults.annualWaterLiters > 5000);

const inr = calculateCarbonImpact(["plant-forward"], "INR");
assert.equal(inr.annualCo2Kg, 110);
assert.equal(inr.monthlySavingsLocal, 4250);
assert.equal(inr.monthlySavingsFormatted, "₹4,250");
console.log("PASS tests/calculator.test.ts");
