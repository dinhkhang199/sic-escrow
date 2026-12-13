// Static decode test for the SIC task board (no network).
// Run: node examples/task-board/test/decode.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";

// Fixture: getTask(1) return from Base mainnet (captured 2026-12-12), 11 words.
const HEX =
  "0x" +
  "000000000000000000000000bfca846b085c94c490488d036735ce903da2faaa" + // poster
  "000000000000000000000000bea03ee7f9fbea92b5443f3deedec2fb7e0c4615" + // worker
  "0000000000000000000000000000000000000000000000000000000000000000" + // amount
  "000000000000000000000000000000000000000000000000000000006b127e60" + // deadline
  "000000000000000000000000000000000000000000000000000000006b127051" + // postedAt
  "000000000000000000000000000000000000000000000000000000006b127052" + // submittedAt
  "0000000000000000000000000000000000000000000000000000000000000032" + // feeBps 50
  "0000000000000000000000000000000000000000000000000000000000000005" + // status 5 Accepted
  "a57b7da32ca17fc41f9008b3dcc3e4ca6901201b8dcae5f2e38c439a12caf2ae" + // specHash
  "14502d3ab34ae28d404da8f6ec0501c6f295f66caa41e122cfa9b1291bc0f9e8" + // resultHash
  "0000000000000000000000000000000000000000000000000000000000000000";  // disputeReasonHash

const w = (h, i) => h.slice(2 + i * 64, 2 + (i + 1) * 64);
const addr = (h, i) => "0x" + w(h, i).slice(24);
const uint = (h, i) => BigInt("0x" + w(h, i));
function decodeTask(h) {
  const b = 0;
  return {
    poster: addr(h, b + 0),
    worker: addr(h, b + 1),
    amount: uint(h, b + 2),
    deadline: uint(h, b + 3),
    feeBps: Number(uint(h, b + 6)),
    status: Number(uint(h, b + 7)),
    specHash: "0x" + w(h, b + 8),
  };
}
function fmtUsdc(raw) {
  const base = 1000000n, whole = raw / base, frac = (raw % base).toString().padStart(6, "0");
  return whole + "." + frac;
}

test("decodes poster/worker/amount/deadline/status", () => {
  const t = decodeTask(HEX);
  assert.equal(t.poster, "0xbfca846b085c94c490488d036735ce903da2faaa");
  assert.equal(t.worker, "0xbea03ee7f9fbea92b5443f3deedec2fb7e0c4615");
  assert.equal(t.amount, 0n);
  assert.equal(t.deadline, 1796374112n);
  assert.equal(t.feeBps, 50);
  assert.equal(t.status, 5);
  assert.equal(t.specHash, "0xa57b7da32ca17fc41f9008b3dcc3e4ca6901201b8dcae5f2e38c439a12caf2ae");
});

test("USDC formatting is exact", () => {
  assert.equal(fmtUsdc(0n), "0.000000");
  assert.equal(fmtUsdc(1n), "0.000001");
  assert.equal(fmtUsdc(1500000n), "1.500000");
  assert.equal(fmtUsdc(14925000n), "14.925000");
});

test("word count is 11 (fixed struct, no offset word)", () => {
  assert.equal((HEX.length - 2) / 64, 11);
});
