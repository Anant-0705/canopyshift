import assert from "node:assert/strict";
import { SlidingWindowLimiter } from "../src/lib/carbon/rateLimit";

const lim = new SlidingWindowLimiter(2);
const t = 2_000_000;
assert.equal(lim.allow("ip1", t).allowed, true);
assert.equal(lim.allow("ip1", t + 500).allowed, true);
assert.equal(lim.allow("ip1", t + 1000).allowed, false);
assert.equal(lim.allow("ip1", t + 61_000).allowed, true);
console.log("PASS tests/rateLimit.test.ts");
