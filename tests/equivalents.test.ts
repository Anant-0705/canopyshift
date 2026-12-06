import assert from "node:assert/strict";
import { computeImpactEquivalents } from "../src/lib/carbon/equivalents";

const eq = computeImpactEquivalents(250);
assert.ok(eq.treesPlantedEquivalent > 10 && eq.treesPlantedEquivalent < 13);
assert.ok(eq.carKmAvoided > 1000);
assert.equal(computeImpactEquivalents(-50).carKmAvoided, 0);
console.log("PASS tests/equivalents.test.ts");
