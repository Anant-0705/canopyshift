import assert from "node:assert/strict";
import { appendLedgerEntry, getLedgerSnapshot } from "../src/lib/carbon/ledger";

const before = getLedgerSnapshot().totalCo2Kg;
const added = appendLedgerEntry({ campus: "KIET", habitsCount: 3, annualCo2Kg: 180 });
const after = getLedgerSnapshot().totalCo2Kg;
assert.equal(after - before, 180);
assert.equal(added.campus, "KIET");
console.log("PASS tests/ledger.test.ts");
