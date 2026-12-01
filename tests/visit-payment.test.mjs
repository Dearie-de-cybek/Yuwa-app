import assert from "node:assert/strict";
import test from "node:test";
import { cancellationAmounts, checkoutAmount, heldAmount } from "../src/lib/visit-payment.ts";

const deposit = { fee: 30, payment: "paid", refundIfCancel: false };
const fullPayment = { ...deposit, charge: 70 };

test("checkout shows the full charge and falls back to the saved fee for older visits", () => {
  assert.equal(checkoutAmount(fullPayment), 70);
  assert.equal(checkoutAmount(deposit), 30);
  assert.equal(checkoutAmount({ fee: 30, charge: 0 }), 0);
});

test("early cancellation refunds the full charge", () => {
  assert.deepEqual(cancellationAmounts({ ...fullPayment, refundAmount: 70, refundIfCancel: true }), { refund: 70, kept: 0 });
});

test("late cancellation shows the amount refunded and the fee retained", () => {
  assert.deepEqual(cancellationAmounts({ ...fullPayment, refundAmount: 40, refundIfCancel: true }), { refund: 40, kept: 30 });
  assert.deepEqual(cancellationAmounts({ ...deposit, refundAmount: 0 }), { refund: 0, kept: 30 });
});

test("an earlier refund reduces the balance available to retain", () => {
  assert.equal(heldAmount({ ...fullPayment, refunded: 45 }), 25);
  assert.deepEqual(cancellationAmounts({ ...fullPayment, refunded: 45, refundAmount: 0 }), { refund: 0, kept: 25 });
});

test("legacy flags are used only when the server has not quoted a refund", () => {
  const legacy = { ...deposit, refundIfCancel: true };
  assert.deepEqual(cancellationAmounts(legacy), { refund: 30, kept: 0 });
  assert.deepEqual(cancellationAmounts({ ...legacy, refundAmount: 0 }), { refund: 0, kept: 30 });
});

test("releasing an unpaid booking does not claim a payment was retained", () => {
  assert.deepEqual(cancellationAmounts({ ...fullPayment, payment: "due" }), { refund: 0, kept: 0 });
});
