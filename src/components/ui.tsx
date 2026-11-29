// Shared type and controls. One upright family; hierarchy comes from weight, size and colour.
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { useRef, type ReactNode } from "react";
import { Animated, Platform, Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextProps, type ViewStyle } from "react-native";
import Svg, { Line } from "react-native-svg";
import { photo } from "@/lib/api";
import { c, font, radius, shadow } from "@/theme";
import { Icon, type IconName } from "./icon";
import { easeOut, native } from "./motion";

type Weight = Exclude<keyof typeof font, "poster">;
type T = TextProps & { size?: number; color?: string };
// Phones clip tall or deep glyphs when the line is tighter than the font's own height; browsers don't.
const line = (web: number, device: number) => (Platform.OS === "web" ? web : device);

/** Headings. `leading` loosens or tightens the line for multi-line titles. */
export const Display = ({ size = 30, color = c.ink, leading = 1.24, style, ...p }: T & { leading?: number }) => (
  <Text maxFontSizeMultiplier={1.3} {...p} style={[{ fontFamily: font.bold, fontSize: size, lineHeight: size * line(1.15, leading), letterSpacing: -size * 0.025, color }, style]} />
);
/** The highlighted words inside a heading. */
export const Accent = ({ style, color = c.rose, ...p }: TextProps & { color?: string }) => <Text {...p} style={[{ fontFamily: font.bold, color }, style]} />;
export const Poster = ({ size = 48, color = c.rose, style, ...p }: T) => (
  <Text maxFontSizeMultiplier={1.3} {...p} style={[{ fontFamily: font.poster, fontSize: size, lineHeight: size * line(1.02, 1.2), textTransform: "uppercase", color }, style]} />
);
/** Small uppercase tags and eyebrows. */
export const Label = ({ size = 10, color = c.ink, style, ...p }: T) => (
  <Text maxFontSizeMultiplier={1.4} {...p} style={[{ fontFamily: font.bold, fontSize: size, lineHeight: Math.round(size * 1.35), letterSpacing: size * 0.06, textTransform: "uppercase", color }, style]} />
);
/** Labels and rows keep the font's natural line, as the design does. Pass `leading` (about 1.5) for running text. */
export const Body = ({ size = 15, color = c.ink, weight = "regular", leading = 1.3, style, ...p }: T & { weight?: Weight; leading?: number }) => (
  <Text maxFontSizeMultiplier={1.5} {...p} style={[{ fontFamily: font[weight], fontSize: size, lineHeight: Math.round(size * leading), color }, style]} />
);

export const tap = () => { if (Platform.OS === "ios") Haptics.selectionAsync(); };

// Layout that decides where a pressable sits among its siblings belongs on the outer view.
const OUTER = ["flex", "flexGrow", "flexShrink", "flexBasis", "alignSelf", "position", "top", "right", "bottom", "left", "zIndex", "margin", "marginTop", "marginRight", "marginBottom", "marginLeft", "marginHorizontal", "marginVertical", "width"];

type PressProps = Omit<PressableProps, "style" | "children"> & { children: ReactNode; style?: StyleProp<ViewStyle>; sink?: number };

/** Pressable that sinks under the finger and springs back faster than it went. */
export function Press({ children, style, onPress, sink = 0.97, disabled, ...p }: PressProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v: number, duration: number) => Animated.timing(scale, { toValue: v, duration, easing: easeOut, useNativeDriver: native }).start();
  const flat = (StyleSheet.flatten(style) ?? {}) as Record<string, unknown>;
  const outer = Object.fromEntries(Object.entries(flat).filter(([k]) => OUTER.includes(k)));
  const inner = Object.fromEntries(Object.entries(flat).filter(([k]) => !OUTER.includes(k)));
  // A flex or fixed-width wrapper must be filled by what it wraps.
  const fill: ViewStyle = flat.width !== undefined ? { width: "100%" } : {};
  return (
    <Pressable accessibilityRole="button" disabled={disabled} {...p} style={outer} onPress={(e) => { tap(); onPress?.(e); }}
      onPressIn={() => to(sink, 110)} onPressOut={() => to(1, 180)}>
      <Animated.View style={[inner, fill, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

const tones = {
  rose: { bg: c.rose, fg: c.white, dot: c.white, arrow: c.rose },
  butter: { bg: c.butter, fg: c.ink, dot: c.ink, arrow: c.butter },
  ink: { bg: c.ink, fg: c.porcelain, dot: c.butter, arrow: c.ink },
  blush: { bg: c.blush, fg: c.ink, dot: c.white, arrow: c.rose },
};
export type Tone = keyof typeof tones;

type ButtonProps = {
  title: string; onPress: () => void; tone?: Tone; disabled?: boolean; style?: StyleProp<ViewStyle>;
  /** A round arrow at the end: the "go forward" button. */
  arrow?: boolean;
  icon?: IconName; trailing?: IconName; height?: number;
};

export function Button({ title, onPress, tone = "rose", disabled, style, arrow, icon, trailing, height = arrow ? 56 : 48 }: ButtonProps) {
  const t = tones[tone];
  const dot = height - 12;
  return (
    <Press onPress={onPress} disabled={disabled} accessibilityState={{ disabled }} accessibilityLabel={title}
      style={[{ height, borderRadius: radius.pill, backgroundColor: t.bg, flexDirection: "row", alignItems: "center", justifyContent: arrow ? "space-between" : "center", gap: 8, paddingLeft: arrow ? 22 : 18, paddingRight: arrow ? 6 : 18, opacity: disabled ? 0.45 : 1 }, style]}>
      {icon && <Icon name={icon} color={t.fg} size={18} />}
      <Body size={arrow ? 15 : 14} weight="bold" color={t.fg} numberOfLines={1} style={{ flexShrink: 1 }}>{title}</Body>
      {trailing && <Icon name={trailing} color={t.fg} size={16} />}
      {arrow && (
        <View style={{ width: dot, height: dot, borderRadius: dot / 2, backgroundColor: t.dot, alignItems: "center", justifyContent: "center" }}>
          <Icon name="arrow" color={t.arrow} size={20} />
        </View>
      )}
    </Press>
  );
}

type RoundProps = { icon: IconName; label: string; onPress: () => void; size?: number; iconSize?: number; bg?: string; color?: string; lifted?: boolean; children?: ReactNode; style?: StyleProp<ViewStyle> };

export function RoundButton({ icon, label, onPress, size = 44, iconSize = 20, bg = c.white, color = c.ink, lifted = true, children, style }: RoundProps) {
  return (
    <Press onPress={onPress} accessibilityLabel={label} sink={0.92} hitSlop={size < 44 ? (44 - size) / 2 : 0}
      style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: "center", justifyContent: "center" }, lifted && { boxShadow: shadow.soft }, style]}>
      <Icon name={icon} color={color} size={iconSize} />
      {children}
    </Press>
  );
}

/** `top` keeps faces in frame when a tall photo is cropped into a wide space. */
export function Photo({ src, alt, style, width = 800, top }: { src: string; alt: string; style?: StyleProp<ViewStyle>; width?: number; top?: string }) {
  return (
    <View style={[{ overflow: "hidden", backgroundColor: c.dusty }, style]}>
      <Image source={{ uri: photo(src, width) }} accessibilityLabel={alt} accessible={!!alt} contentFit="cover" contentPosition={top ? { top: top as `${number}%`, left: "50%" } : "center"} transition={250} style={{ width: "100%", height: "100%" }} />
    </View>
  );
}

/** A dashed or dotted rule. Drawn, because Android cannot dash a single border edge. */
export function DashLine({ dots = false, style }: { dots?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ height: 2, overflow: "hidden" }, style]}>
      <Svg width="100%" height={2}>
        <Line x1="1" y1="1" x2="100%" y2="1" stroke="#6f0d3d4d" strokeWidth={dots ? 2 : 1.5} strokeDasharray={dots ? "0.1 5" : "5 4"} strokeLinecap={dots ? "round" : "butt"} />
      </Svg>
    </View>
  );
}
