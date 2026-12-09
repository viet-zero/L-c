import test from "node:test";
import assert from "node:assert/strict";
import { playerQr } from "../src/lib/qr.ts";

test("player QR creates a valid-sized matrix for the fixed-width public ID", () => {
  const matrix = playerQr("01234567");
  assert.equal(matrix.length, 21);
  assert.ok(matrix.every(row => row.length === 21));
  assert.ok(matrix.flat().some(Boolean));
});

test("player QR rejects anything other than eight digits", () => {
  assert.throws(() => playerQr("123"));
  assert.throws(() => playerQr("12AB5678"));
});
