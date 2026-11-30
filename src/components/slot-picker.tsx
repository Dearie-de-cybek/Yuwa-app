// Month calendar plus start times, used to book and to reschedule.
import { useState } from "react";
import { Animated, Pressable, View } from "react-native";
import { bookingConfig } from "@/content/booking";
import { dateParts, monthGrid, monthTitle, prettyDate, t12 } from "@/lib/format";
import { c, radius, shadow } from "@/theme";
import { card } from "./blocks";
import { Enter, usePop } from "./motion";
import { Body, Display, Press, RoundButton, tap } from "./ui";

type Props = { days: Record<string, string[]>; date: string | null; time: string | null; onDate: (d: string) => void; onTime: (t: string) => void };

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Day({ iso, open, booked, on, onPress }: { iso: string; open: boolean; booked: boolean; on: boolean; onPress: () => void }) {
  const scale = usePop(on);
  const day = dateParts(iso).day;
  return (
    <Pressable disabled={!open} onPress={() => { tap(); onPress(); }} accessibilityRole="button" accessibilityState={{ selected: on, disabled: !open }}
      accessibilityLabel={`${prettyDate(iso)}, ${open ? "open" : booked ? "fully booked" : "not available"}`} style={{ height: 44, alignItems: "center", justifyContent: "center" }}>
      <Animated.View style={[{ width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", transform: [{ scale }] }, on && { backgroundColor: c.rose, boxShadow: shadow.rose }]}>
        <Body size={15} weight={on ? "bold" : open ? "semi" : "regular"} color={on ? c.white : open ? c.ink : c.faint} style={booked && { textDecorationLine: "line-through" }}>{day}</Body>
        {open && !on && <View style={{ position: "absolute", bottom: 5, width: 4, height: 4, borderRadius: 2, backgroundColor: c.pink }} />}
      </Animated.View>
    </Pressable>
  );
}

export function SlotPicker({ days, date, time, onDate, onTime }: Props) {
  const open = Object.keys(days).sort();
  const months = [...new Set(open.map((d) => d.slice(0, 7)))];
  const [month, setMonth] = useState((date ?? open[0] ?? "").slice(0, 7));
  const shown = months.includes(month) ? month : months[0];
  if (!shown) return null;
  const at = months.indexOf(shown);
  const first = open[0], last = open[open.length - 1];
  const closed = Object.entries(bookingConfig.hours).filter(([, h]) => !h).map(([d]) => Number(d));
  const dayNames = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
  const slots = date ? days[date] ?? [] : [];

  return (
    <>
      <View style={[card, { paddingTop: 18, paddingHorizontal: 10, paddingBottom: 14 }]}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 8, paddingBottom: 12 }}>
          <Display size={19} style={{ flex: 1 }} accessibilityLiveRegion="polite">{monthTitle(shown)}</Display>
          <RoundButton icon="back" label="Previous month" size={36} iconSize={16} bg={c.blush} lifted={false} onPress={() => setMonth(months[Math.max(0, at - 1)])} style={{ opacity: at === 0 ? 0.35 : 1 }} />
          <RoundButton icon="next" label="Next month" size={36} iconSize={16} bg={c.blush} lifted={false} onPress={() => setMonth(months[Math.min(months.length - 1, at + 1)])} style={{ opacity: at === months.length - 1 ? 0.35 : 1 }} />
        </View>
        <View style={{ flexDirection: "row" }}>
          {WEEK.map((w) => <Body key={w} size={12} weight="semi" color={c.muted} style={{ flex: 1, textAlign: "center", paddingBottom: 4 }}>{w}</Body>)}
        </View>
        <Enter key={shown} y={0} x={12}>
          {monthGrid(shown).map((week, w) => (
            <View key={w} style={{ flexDirection: "row", marginTop: 4 }}>
              {week.map((iso, d) => (
                <View key={d} style={{ flex: 1 }}>
                  {iso && (
                    <Day iso={iso} on={iso === date} open={!!days[iso]?.length}
                      // Inside the bookable window but with nothing free, on a day the studio normally opens.
                      booked={!days[iso]?.length && iso > first && iso < last && !closed.includes(new Date(`${iso}T00:00:00Z`).getUTCDay())}
                      onPress={() => onDate(iso)} />
                  )}
                </View>
              ))}
            </View>
          ))}
        </Enter>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16, paddingHorizontal: 8, paddingTop: 14, marginTop: 10, borderTopWidth: 1, borderColor: c.line }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.pink }} />
            <Body size={12} color={c.muted}>Open</Body>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Body size={12} color={c.faint} style={{ textDecorationLine: "line-through" }}>12</Body>
            <Body size={12} color={c.muted}>Fully booked</Body>
          </View>
          {closed.length > 0 && <Body size={12} color={c.muted}>Closed {closed.map((d) => dayNames[d]).join(", ")}</Body>}
        </View>
      </View>

      {date && slots.length > 0 && (
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}>
            <Display size={19}>{prettyDate(date)}</Display>
            <Body size={12} color={c.muted}>Adelaide time · {slots.length} open</Body>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -4 }}>
            {slots.map((t, i) => {
              const on = time === t;
              return (
                <Enter key={`${date}-${t}`} index={i} y={8} style={{ width: "33.333%", padding: 4 }}>
                  <Press onPress={() => onTime(t)} accessibilityState={{ selected: on }} accessibilityLabel={t12(t)} sink={0.94}
                    style={[{ height: 48, borderRadius: radius.card - 8, alignItems: "center", justifyContent: "center", backgroundColor: on ? c.rose : c.white, borderWidth: 1.5, borderColor: on ? c.rose : c.edge }, on && { boxShadow: shadow.rose }]}>
                    <Body size={14} weight={on ? "bold" : "semi"} color={on ? c.white : c.ink}>{t12(t)}</Body>
                  </Press>
                </Enter>
              );
            })}
          </View>
        </View>
      )}
    </>
  );
}
