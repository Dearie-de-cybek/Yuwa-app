// One booking: what happens next comes first, then the prep list, then the receipt.
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, AppState, View } from "react-native";
import { Check, Notice, Progress, StatusPill, card } from "@/components/blocks";
import { Icon } from "@/components/icon";
import { Enter } from "@/components/motion";
import { Receipt } from "@/components/receipt";
import { Screen, goBack } from "@/components/screen";
import { SlotPicker } from "@/components/slot-picker";
import { Accent, Body, Button, Display, Press } from "@/components/ui";
import { policy } from "@/content/policy";
import { findVariant } from "@/content/services";
import { site } from "@/content/site";
import { ApiError, changeBooking, getBooking } from "@/lib/api";
import { useContent } from "@/lib/content";
import { prettyDate, t12 } from "@/lib/format";
import { useStore, type Visit } from "@/lib/store";
import { useAndroidBack } from "@/lib/use-android-back";
import { useVisitSync } from "@/lib/use-visit-sync";
import { isUpcoming } from "@/lib/visits";
import { c } from "@/theme";

/** Money held from the online payment. */
const held = (v: Visit) => (v.charge ?? v.fee) - (v.refunded ?? 0);
/** What cancelling now would send back. */
const refundDue = (v: Visit) => v.refundAmount ?? (v.refundIfCancel ? v.fee : 0);

function outcome(v: Visit) {
  const back = v.refunded ?? v.fee;
  if (v.payment === "refunded") return `$${back} has been refunded. Your bank decides how soon it appears.`;
  if (v.payment === "kept") return `$${held(v)} was kept as the cancellation fee.${v.refunded ? ` $${v.refunded} has been refunded.` : ""}`;
  if (v.payment === "refund_failed") return "Your refund hasn't gone through yet. Yuwa will follow up.";
  return v.status === "expired" ? "The payment wasn't made in time, so the slot was released." : "Nothing was charged online.";
}

export default function VisitScreen() {
  const { ref, action } = useLocalSearchParams<{ ref: string; action?: string }>();
  const { visits, ready } = useStore();
  const visit = visits.find((v) => v.ref === ref);
  if (visit) return <Detail key={visit.ref} visit={visit} startMoving={action === "move"} />;
  return (
    <Screen title="Your booking" back={goBack} standalone>
      {ready && <Body>That booking isn&apos;t saved on this phone.</Body>}
    </Screen>
  );
}

function Detail({ visit, startMoving }: { visit: Visit; startMoving: boolean }) {
  const { togglePrep, removeVisit } = useStore();
  const { apply, refresh } = useVisitSync();
  const [mode, setMode] = useState<"view" | "move" | "cancel">("view");
  const [days, setDays] = useState<Record<string, string[]> | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const { findVariant, site, settings } = useContent();
  const contactLine = site.phone ? `Call ${site.phone}` : site.email ? `Email ${site.email}` : "Contact Yuwa";
  const v = findVariant(visit.serviceId);
  const name = v ? `${v.collection.title}: ${v.name}` : visit.serviceName ?? "Appointment";
  const prep = v?.collection.prep ?? [];
  const hours = visit.changeHours ?? settings.freeChangeHours;
  const upcoming = isUpcoming(visit);
  useAndroidBack(mode !== "view", () => setMode("view"));

  // Check with the website on arrival and on return from the payment page.
  const check = useCallback(() => {
    refresh(visit).catch((e: ApiError) => setMsg(e.status === 404 ? `Yuwa can't find this booking any more. ${contactLine}.` : "Couldn't check for updates. Showing what was saved."));
  }, [visit.ref, refresh]); // eslint-disable-line react-hooks/exhaustive-deps
  useFocusEffect(useCallback(() => { check(); }, [check]));
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => { if (s === "active") check(); });
    return () => sub.remove();
  }, [check]);

  async function run(work: () => Promise<unknown>) {
    setBusy(true); setMsg("");
    try { await work(); }
    catch (e) { setMsg((e as ApiError).message); await refresh(visit).catch(() => {}); setMode("view"); }
    finally { setBusy(false); }
  }
  const pay = () => run(async () => { await WebBrowser.openBrowserAsync(visit.checkoutUrl!); await refresh(visit); });
  const cancel = () => run(async () => {
    const r = await changeBooking(visit.ref, visit.token, { action: "cancel", expectAmount: refundDue(visit) });
    await apply(visit, r.booking); setMode("view");
  });
  const openMove = () => run(async () => {
    setDays(null); setDate(null); setTime(null);
    const r = await getBooking(visit.ref, visit.token, true);
    await apply(visit, r.booking); setDays(r.days ?? {}); setDate(Object.keys(r.days ?? {}).sort()[0] ?? null);
    if (r.booking.canReschedule) setMode("move");
  });
  const move = () => run(async () => {
    const r = await changeBooking(visit.ref, visit.token, { action: "reschedule", date: date!, time: time! });
    await apply(visit, r.booking); setMode("view"); setMsg("Done. Your booking has moved.");
  });
  // "Reschedule" on the visits list lands here and goes straight to new times.
  const started = useRef(false);
  useEffect(() => {
    if (!startMoving || started.current) return;
    started.current = true;
    openMove();
  }, [startMoving]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!v) return <Screen title="Your booking" back={goBack} standalone><Body>This service is no longer listed. {contactLine}.</Body></Screen>;

  const dock = (children: React.ReactNode) => <View style={[card, { borderRadius: 28, padding: 12, gap: 8 }]}>{children}</View>;
  const footer =
    mode === "cancel" ? dock(
      <>
        <Button title={busy ? "Cancelling…" : "Yes, cancel booking"} disabled={busy} onPress={cancel} />
        <Button tone="blush" title="Keep booking" disabled={busy} onPress={() => setMode("view")} />
      </>,
    ) : mode === "move" ? dock(
      <>
        <Button title={date && time ? `Move to ${prettyDate(date)}, ${t12(time)}` : "Tap a new start time"} disabled={busy || !date || !time} onPress={move} />
        <Button tone="blush" title="Keep current time" onPress={() => setMode("view")} />
      </>,
    ) : !upcoming && visit.status !== "pending" ? dock(
      <Button title="Book again" arrow onPress={() => router.navigate({ pathname: "/book", params: { service: String(visit.serviceId) } })} />,
    ) : undefined;

  const prep = v.collection.prep;
  const done = prep.filter((p) => visit.prepDone.includes(p)).length;
  const next = visit.status === "pending" ? `Next: pay the $${visit.fee} booking fee. Your time is held for a short while.`
    : visit.status !== "confirmed" ? outcome(visit)
    : upcoming ? (done === prep.length ? "You're all set. See you in the chair." : "Next: tick off your prep list before you come.")
    : "This appointment has passed.";

  return (
    <Screen title={mode === "move" ? "New time" : mode === "cancel" ? "Cancel booking" : "Your booking"} subtitle={`Ref ${visit.ref}`}
      back={mode === "view" ? goBack : () => setMode("view")} footer={footer} footerSpace={mode === "view" ? 80 : 136} standalone>
      {!!msg && <Notice key={msg} icon="info">{msg}</Notice>}
      {busy && <ActivityIndicator color={c.rose} accessibilityLabel="Working" />}

      {mode === "view" && (
        <>
          <Enter style={[card, { padding: 20, gap: 10 }]}>
            <StatusPill status={!upcoming && visit.status === "confirmed" ? "done" : visit.status} />
            <Display>{prettyDate(visit.date)}, <Accent>{t12(visit.time)}</Accent></Display>
            <Body size={14} color={c.muted}>{v.collection.title}: {v.name}</Body>
            {visit.status === "pending" && (
              <View style={{ gap: 8, marginTop: 6 }}>
                {visit.checkoutUrl && <Button title={`Pay $${visit.fee} to confirm`} arrow disabled={busy} onPress={pay} />}
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <Button tone="blush" title="Check payment" disabled={busy} onPress={() => run(() => refresh(visit))} style={{ flex: 1 }} />
                  <Button tone="blush" title="Release time" disabled={busy} onPress={() => { setMsg(""); setMode("cancel"); }} style={{ flex: 1 }} />
                </View>
              </View>
            )}
            {upcoming && visit.status === "confirmed" && (visit.canReschedule || visit.canCancel) && (
              <View style={{ flexDirection: "row", gap: 8, marginTop: 6 }}>
                {visit.canReschedule && <Button title="Reschedule" icon="reschedule" disabled={busy} onPress={openMove} style={{ flex: 1 }} />}
                {visit.canCancel && <Button tone="blush" title="Cancel" onPress={() => { setMsg(""); setMode("cancel"); }} style={{ flex: 1 }} />}
              </View>
            )}
            {upcoming && visit.status === "confirmed" && !visit.canReschedule && (
              <Body size={12} color={c.muted}>Online rescheduling is available once, {policy.freeChangeHours} hours or more before. {contactLine} with your reference for other changes.</Body>
            )}
          </Enter>

          <Notice key={next}>{next}</Notice>

          {upcoming && visit.status === "confirmed" && (
            <Enter index={2} style={[card, { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 8 }]}>
              <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginBottom: 10 }}>
                <Display size={22}>Your <Accent>prep</Accent></Display>
                <Body size={13} weight="bold" color={c.rose} accessibilityLiveRegion="polite">{done} of {prep.length}</Body>
              </View>
              <Progress value={prep.length ? done / prep.length : 0} style={{ marginBottom: 10 }} />
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 }}>
                <Icon name="bell" size={14} color={c.muted} />
                <Body size={12} color={c.muted}>{visit.reminderId ? "Reminder set for the day before" : "No reminder set for this booking"}</Body>
              </View>
              {prep.map((p) => {
                const on = visit.prepDone.includes(p);
                return (
                  <Press key={p} onPress={() => togglePrep(visit.ref, p)} sink={0.98} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={p}
                    style={{ flexDirection: "row", gap: 12, paddingVertical: 12, minHeight: 48, borderTopWidth: 1, borderColor: c.line }}>
                    <Check on={on} />
                    <Body size={14} leading={1.45} color={on ? c.muted : c.ink} style={{ flex: 1, textDecorationLine: on ? "line-through" : "none" }}>{p}</Body>
                  </Press>
                );
              })}
            </Enter>
          )}

          <Enter index={3}>
            <Receipt serviceId={v.id} when={`${prettyDate(visit.date)}, ${t12(visit.time)}`} reference={visit.ref} payment={visit.payment}
              heading={visit.status === "confirmed" ? "Booked" : visit.status === "pending" ? "Awaiting payment" : "Not booked"} />
          </Enter>

          {!upcoming && <Button tone="blush" title="Remove from this list" onPress={() => { removeVisit(visit.ref); goBack(); }} />}
        </>
      )}

      {mode === "cancel" && (
        <Enter style={[card, { padding: 20, gap: 10 }]}>
          <Display size={24}>{visit.status === "pending" ? "Release this time?" : "Cancel this booking?"}</Display>
          <Body weight="semi">
            {visit.refundIfCancel ? `Your $${visit.fee} booking fee will be refunded.`
              : visit.payment === "paid" ? `It is less than ${policy.freeChangeHours} hours away, so the $${visit.fee} booking fee will be kept as the cancellation fee.`
              : "Nothing has been charged."}
          </Body>
          <Body size={13} color={c.muted}>{prettyDate(visit.date)}, {t12(visit.time)} · {v.name}</Body>
        </Enter>
      )}

      {mode === "move" && days && (
        <>
          <Body size={13} color={c.muted}>You can reschedule once. Your booking fee moves with you.</Body>
          {visit.payment === "paid" && <Body size={13} weight="semi">If the new time is less than {policy.freeChangeHours} hours away, the fee can no longer be refunded.</Body>}
          {Object.keys(days).length === 0 ? <Body>No other times are open. {contactLine}.</Body>
            : <SlotPicker days={days} date={date} time={time} onDate={(d) => { setDate(d); setTime(null); }} onTime={setTime} />}
        </>
      )}
    </Screen>
  );
}
