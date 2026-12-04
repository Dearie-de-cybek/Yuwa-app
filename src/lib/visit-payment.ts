import type { BookingView } from "./api";

export function checkoutAmount(visit: Pick<BookingView, "charge" | "fee">) {
  return visit.charge ?? visit.fee;
}

export function heldAmount(visit: Pick<BookingView, "charge" | "fee" | "refunded">) {
  return Math.max(0, checkoutAmount(visit) - (visit.refunded ?? 0));
}

export function cancellationAmounts(visit: Pick<BookingView, "charge" | "fee" | "payment" | "refunded" | "refundAmount" | "refundIfCancel">) {
  const refund = visit.refundAmount ?? (visit.refundIfCancel ? visit.fee : 0);
  const kept = visit.payment === "paid" ? Math.max(0, heldAmount(visit) - refund) : 0;
  return { refund, kept };
}
