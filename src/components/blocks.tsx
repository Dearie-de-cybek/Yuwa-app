// Small building blocks that give the user direction: sections, rows, progress, switches and status.
import { useState, type ReactNode } from "react";
import { Animated, Pressable, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from "react-native";
import type { Status } from "@/lib/api";
import { c, font, radius, shadow } from "@/theme";
import { Icon, type IconName } from "./icon";
import { Enter, usePop, useTween } from "./motion";
import { Body, Display, Label, Press, tap } from "./ui";

export const card = { borderRadius: radius.card, backgroundColor: c.white, boxShadow: shadow.card } as const;

export function Section({ title, action, onAction, size = 22 }: { title: string; action?: string; onAction?: () => void; size?: number }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
      <Display size={size} accessibilityRole="header" style={{ flexShrink: 1 }}>{title}</Display>
      {action && onAction && (
        <Press onPress={onAction} accessibilityRole="link" accessibilityLabel={action} hitSlop={14}>
          <Body size={13} weight="semi" color={c.rose}>{action}</Body>
        </Press>
      )}
    </View>
  );
}

/** A titled card of rows, with hairlines between them. */
export function Group({ title, action, onAction, hint, children, padded }: { title?: string; action?: string; onAction?: () => void; hint?: string; children: ReactNode; padded?: boolean }) {
  const rows = (Array.isArray(children) ? children : [children]).filter(Boolean);
  return (
    <View style={{ gap: 8 }}>
      {!!title && (
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 6 }}>
          <Label color={c.muted} accessibilityRole="header">{title}</Label>
          {action && onAction && <Press onPress={onAction} accessibilityLabel={`${action} ${title}`} hitSlop={14}><Body size={13} weight="bold" color={c.rose}>{action}</Body></Press>}
        </View>
      )}
      <View style={[card, padded && { paddingHorizontal: 16, paddingVertical: 4 }, { overflow: "hidden" }]}>
        {rows.map((row, i) => <View key={i} style={i > 0 && { borderTopWidth: 1, borderColor: c.line }}>{row}</View>)}
      </View>
      {!!hint && <Body size={12} color={c.muted} style={{ paddingHorizontal: 6 }}>{hint}</Body>}
    </View>
  );
}

type RowProps = { title: string; hint?: string; icon?: IconName; leading?: ReactNode; trailing?: ReactNode; onPress?: () => void; color?: string };

export function Row({ title, hint, icon, leading, trailing, onPress, color = c.ink }: RowProps) {
  const body = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16, paddingVertical: 12, minHeight: 62 }}>
      {leading ?? (icon && <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: c.blush, alignItems: "center", justifyContent: "center" }}><Icon name={icon} color={c.rose} size={19} /></View>)}
      <View style={{ flex: 1 }}>
        <Body size={15} weight="semi" color={color}>{title}</Body>
        {!!hint && <Body size={12} color={c.muted}>{hint}</Body>}
      </View>
      {trailing}
      {!trailing && onPress && color === c.ink && <Icon name="next" color={c.muted} size={18} />}
    </View>
  );
  return onPress ? <Press onPress={onPress} sink={0.985} accessibilityLabel={title}>{body}</Press> : body;
}

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  // Native thread: turning reminders on or off keeps JavaScript busy just as the switch moves.
  const on = useTween(value ? 1 : 0, 220);
  return (
    <Pressable onPress={() => { tap(); onChange(!value); }} accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value }} hitSlop={10}>
      <View style={{ width: 50, height: 30, borderRadius: 15, padding: 3, backgroundColor: c.dusty, overflow: "hidden" }}>
        <Animated.View style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: c.rose, opacity: on }} />
        <Animated.View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: c.white, boxShadow: shadow.soft, transform: [{ translateX: on.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }] }} />
      </View>
    </Pressable>
  );
}

/** A round tick box that swells as it fills. */
export function Check({ on, size = 24 }: { on: boolean; size?: number }) {
  const scale = usePop(on);
  return (
    <Animated.View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: c.rose, backgroundColor: on ? c.rose : "transparent", alignItems: "center", justifyContent: "center", transform: [{ scale }] }}>
      {on && <Icon name="check" color={c.white} size={size * 0.6} stroke={3} />}
    </Animated.View>
  );
}

/** Grows from the left whenever the amount changes. */
export function Progress({ value, style }: { value: number; style?: StyleProp<ViewStyle> }) {
  const grow = useTween(Math.max(0, Math.min(1, value)), 520);
  return (
    <View style={[{ height: 6, borderRadius: 3, backgroundColor: c.blush, overflow: "hidden" }, style]}>
      <Animated.View style={{ flex: 1, borderRadius: 3, backgroundColor: c.rose, transformOrigin: "left", transform: [{ scaleX: grow }] }} />
    </View>
  );
}

/** Two or three choices in one pill; the white thumb slides to the chosen one. */
export function Segmented<T extends string>({ options, value, onChange }: { options: (readonly [T, string])[]; value: T; onChange: (v: T) => void }) {
  const [width, setWidth] = useState(0);
  const at = useTween(Math.max(0, options.findIndex(([k]) => k === value)), 260);
  const each = width ? (width - 10) / options.length : 0;
  return (
    <View accessibilityRole="tablist" onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ flexDirection: "row", padding: 5, borderRadius: radius.pill, backgroundColor: c.blush }}>
      {each > 0 && (
        <Animated.View style={{ position: "absolute", left: 5, top: 5, width: each, height: 42, borderRadius: radius.pill, backgroundColor: c.white, boxShadow: shadow.soft,
          transform: [{ translateX: at.interpolate({ inputRange: [0, 1], outputRange: [0, each] }) }] }} />
      )}
      {options.map(([key, title]) => (
        <Pressable key={key} onPress={() => { tap(); onChange(key); }} accessibilityRole="tab" accessibilityState={{ selected: key === value }}
          style={{ flex: 1, height: 42, alignItems: "center", justifyContent: "center" }}>
          <Body size={14} weight={key === value ? "bold" : "semi"} color={key === value ? c.ink : c.muted}>{title}</Body>
        </Pressable>
      ))}
    </View>
  );
}

/** Numbered booking progress: a tick behind you, rose where you are. */
export function Steps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <View accessible accessibilityLabel={`Step ${current} of ${steps.length}: ${steps[current - 1]}`} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      {steps.map((s, i) => {
        const done = i + 1 < current, here = i + 1 === current;
        return [
          i > 0 && <Progress key={`line-${s}`} value={i < current ? 1 : 0} style={{ flex: 1, height: 2 }} />,
          <View key={s} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: done || here ? c.rose : c.blush, alignItems: "center", justifyContent: "center" }}>
              {done ? <Icon name="check" color={c.white} size={14} stroke={3} /> : <Body size={13} weight="heavy" color={here ? c.white : c.muted}>{i + 1}</Body>}
            </View>
            <Body size={13} weight={here ? "bold" : "medium"} color={done || here ? c.ink : c.muted}>{s}</Body>
          </View>,
        ];
      })}
    </View>
  );
}

export function Numbered({ items }: { items: (readonly [string, string])[] }) {
  return (
    <View style={{ gap: 14 }}>
      {items.map(([title, text], i) => (
        <View key={title} style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.rose, alignItems: "center", justifyContent: "center" }}><Body size={13} weight="heavy" color={c.white}>{i + 1}</Body></View>
          <View style={{ flex: 1 }}>
            <Body size={15} weight="semi">{title}</Body>
            <Body size={13} leading={1.45} color={c.muted}>{text}</Body>
          </View>
        </View>
      ))}
    </View>
  );
}

export function Tag({ text, bg = c.blush, fg = c.berry, size = 9 }: { text: string; bg?: string; fg?: string; size?: number }) {
  return <View style={{ alignSelf: "flex-start", backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 }}><Label size={size} color={fg} numberOfLines={1}>{text}</Label></View>;
}

const statuses: Record<Status | "done", [string, string, string]> = {
  confirmed: ["Confirmed", c.ink, c.porcelain], pending: ["Pay to confirm", c.butter, c.ink], cancelled: ["Cancelled", c.blush, c.berry],
  expired: ["Not paid", c.blush, c.berry], done: ["Done", c.blush, c.ink],
};
export function StatusPill({ status }: { status: Status | "done" }) {
  const [text, bg, fg] = statuses[status];
  return <Tag text={text} bg={bg} fg={fg} />;
}

/** A butter banner for the thing to notice. */
export function Notice({ children, icon = "burst" }: { children: ReactNode; icon?: IconName }) {
  return (
    <Enter y={8} style={{ flexDirection: "row", gap: 12, alignItems: "center", backgroundColor: c.butter, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 14 }}>
      <Icon name={icon} size={22} />
      <Body size={14} leading={1.45} weight="semi" selectable style={{ flex: 1 }}>{children}</Body>
    </Enter>
  );
}

export function Field({ label, optional, onFocus, onBlur, ...p }: TextInputProps & { label: string; optional?: boolean }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Body size={13} weight="semi">{label}{optional && <Body size={13} color={c.muted}> (optional)</Body>}</Body>
      <TextInput accessibilityLabel={label} placeholderTextColor={c.muted} selectionColor={c.rose} cursorColor={c.rose} {...p}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }} onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        style={{ fontFamily: font.regular, fontSize: 16, color: c.ink, minHeight: p.multiline ? 92 : 54, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 18, backgroundColor: focused ? c.white : c.porcelain, borderWidth: 1.5, borderColor: focused ? c.rose : c.dusty, textAlignVertical: p.multiline ? "top" : "center" }} />
    </View>
  );
}
