// The booking summary as a till slip, matching the website card.
import { useState } from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useContent } from "@/lib/content";
import { fmtPrice } from "@/content/services";
import { shortDuration } from "@/lib/format";
import type { Payment } from "@/lib/api";
import type { Visit } from "@/lib/store";
import { checkoutAmount } from "@/lib/visit-payment";
import { c } from "@/theme";
import { Logo } from "./logo";
import { Sticker } from "./sticker";
import { Accent, Body, DashLine, Display, Label } from "./ui";

function Torn({ width, flip }: { width: number; flip?: boolean }) {
  const n = Math.max(1, Math.round(width / 16));
  const w = width / n;
  const d = `M0 8 ${Array.from({ length: n }, (_, i) => `L${(i + 0.5) * w} 0 L${(i + 1) * w} 8`).join(" ")} Z`;
  return (
    <Svg width={width} height={8} style={flip ? { transform: [{ scaleY: -1 }] } : undefined}>
      <Path d={d} fill={c.blush} />
    </Svg>
  );
}

const Rule = () => <DashLine style={{ marginVertical: 16 }} />;

const Line = ({ label, value }: { label: string; value: string }) => (
  <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8, marginBottom: 10 }}>
    <Label>{label}</Label>
    <DashLine dots style={{ flex: 1, minWidth: 12, marginBottom: 4 }} />
    <Body size={14} weight="semi" selectable style={{ maxWidth: "65%", textAlign: "right" }}>{value}</Body>
  </View>
);

// Decorative bars only. It encodes nothing.
const Barcode = () => (
  <View aria-hidden style={{ flexDirection: "row", justifyContent: "center", height: 34, gap: 2.5, overflow: "hidden" }}>
    {Array.from({ length: 40 }, (_, i) => <View key={i} style={{ width: [1, 3, 1, 2, 4, 1, 2][(i * 5) % 7], backgroundColor: c.ink }} />)}
  </View>
);

const feeNote: Record<Payment, string> = {
  none: "Not charged", due: "Due now", paid: "Paid", refunded: "Refunded", kept: "Kept as cancellation fee", refund_failed: "Refund pending",
};

type Props = { visit: Visit; when: string; heading: string };

/** Shows what this booking was actually charged, even if prices have changed since. */
export function Receipt({ visit, when, heading }: Props) {
  const [width, setWidth] = useState(0);
  const { findVariant, settings, book } = useContent();
  const v = findVariant(visit.serviceId);
  const [group, ...rest] = (visit.serviceName ?? "").split(": ");
  const name = v?.name ?? (rest.join(": ") || "Appointment");
  const price = visit.price !== undefined ? visit.price : v?.price ?? null;
  const mins = visit.mins ?? v?.mins;
  const { fee, payment, ref: reference } = visit;
  const charge = checkoutAmount(visit);
  const refunded = visit.refunded ?? 0;
  const full = charge > fee;
  const online = payment === "paid" || payment === "due" ? charge - refunded : fee;
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ marginTop: 34 }}>
      {width > 0 && <Torn width={width} />}
      <View style={{ backgroundColor: c.blush, paddingHorizontal: 22, paddingTop: 20, paddingBottom: 18 }}>
        <Logo size={40} />
        <Label size={11} color={c.rose} style={{ marginTop: 14 }}>{heading}</Label>
        <Rule />
        <Display size={26}>{name}</Display>
        <Body size={13} color={c.muted} style={{ marginBottom: 14 }}>{v?.collection.title ?? group}</Body>
        {mins !== undefined && <Line label="Duration" value={shortDuration(mins)} />}
        <Line label="When" value={when} />
        {reference && <Line label="Ref" value={reference} />}
        <Rule />
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 }}>
          <Display size={22}>Price</Display>
          <Display size={price ? 34 : 24} color={c.rose}>{fmtPrice(price)}</Display>
        </View>
        {charge > 0 || fee > 0 ? (
          <>
            {full ? <Line label={payment === "due" ? "Due online" : "Online payment"} value={`$${charge} · ${payment === "kept" ? "Fee kept" : feeNote[payment]}`} />
              : <Line label="Booking fee" value={`$${fee} · ${feeNote[payment]}`} />}
            {refunded > 0 && <Line label="Refunded" value={`$${refunded}`} />}
            {payment !== "refunded" && payment !== "kept" && <Line label="Pay later" value={price === null ? "Set by Yuwa" : `$${Math.max(0, price - online)}`} />}
          </>
        ) : <Body size={12} weight="semi" style={{ textAlign: "right" }}>No booking fee</Body>}
        <Rule />
        <Body size={12} leading={1.5} color={c.muted} style={{ textAlign: "center" }}>
          {fee > 0 ? `Fee refunded if you cancel ${visit.changeHours ?? settings.freeChangeHours} hours or more before. ` : ""}{book.receiptNote}
        </Body>
        <Rule />
        <Barcode />
        <Body size={18} style={{ textAlign: "center", marginTop: 10 }}><Accent>See you in the chair</Accent></Body>
      </View>
      {width > 0 && <Torn width={width} flip />}
      <View style={{ position: "absolute", right: -6, top: -34 }}>
        <Sticker kind={v?.collection.slug === "makeup" ? "makeup" : "braid"} size={100} />
      </View>
    </View>
  );
}
