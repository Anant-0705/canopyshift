import assert from "node:assert/strict";
import { LedgerEntryRequestSchema, PlanRequestSchema } from "../src/lib/carbon/schemas";

const p = PlanRequestSchema.parse({ activeHabits: ["Cold-water laundry"], currency: "INR" });
assert.equal(p.currency, "INR");

const l = LedgerEntryRequestSchema.parse({ studentCampus: "KIET", habitLabels: ["Transit"], annualCo2Kg: 75 });
assert.equal(l.annualCo2Kg, 75);
console.log("PASS tests/schemas.test.ts");
