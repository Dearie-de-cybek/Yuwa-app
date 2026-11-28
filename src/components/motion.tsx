// Motion shared by every screen: one easing curve, entrances, state transitions and loops.
// Everything moves with transform and opacity, and holds still when the phone asks for reduced motion.
import { useEffect, useState, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, type StyleProp, type ViewStyle } from "react-native";

export const native = Platform.OS !== "web";
export const easeOut = Easing.bezier(0.23, 1, 0.32, 1);
export const easeInOut = Easing.bezier(0.77, 0, 0.175, 1);

// Remembered between mounts, so later screens know the answer on their first frame.
let reduceKnown = false;

export function useReduceMotion() {
  const [reduce, setReduce] = useState(reduceKnown);
  useEffect(() => {
    const set = (v: boolean) => { reduceKnown = v; setReduce(v); };
    AccessibilityInfo.isReduceMotionEnabled().then(set);
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", set);
    return () => sub.remove();
  }, []);
  return reduce;
}

/** An animated number that eases towards `to` whenever it changes. */
export function useTween(to: number, duration = 240, driver = native) {
  const [v] = useState(() => new Animated.Value(to));
  const reduce = useReduceMotion();
  useEffect(() => {
    const a = Animated.timing(v, { toValue: to, duration: reduce ? 0 : duration, easing: easeOut, useNativeDriver: driver });
    a.start();
    return () => a.stop();
  }, [to, duration, driver, reduce, v]);
  return v;
}

type EnterProps = {
  children: ReactNode;
  /** Position in a list: each step waits a little longer. Capped so long lists never feel slow. */
  index?: number;
  delay?: number; y?: number; x?: number; scale?: number;
  style?: StyleProp<ViewStyle>;
};

/** Fades and settles its content into place when it first appears. Give it a new `key` to play again. */
export function Enter({ children, index = 0, delay = 0, y = 14, x = 0, scale = 1, style }: EnterProps) {
  const [v] = useState(() => new Animated.Value(0));
  const reduce = useReduceMotion();
  useEffect(() => {
    const a = Animated.timing(v, { toValue: 1, duration: reduce ? 0 : 420, delay: reduce ? 0 : delay + Math.min(index, 8) * 55, easing: easeOut, useNativeDriver: native });
    a.start();
    return () => a.stop();
  }, [v, reduce, delay, index]);
  const from = (n: number, end = 0) => v.interpolate({ inputRange: [0, 1], outputRange: [n, end] });
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateX: from(x) }, { translateY: from(y) }, { scale: from(scale, 1) }] }]}>
      {children}
    </Animated.View>
  );
}

/** A quick swell when `on` turns true: saving a look, ticking off prep. Silent on first render. */
export function usePop(on: boolean) {
  const [scale] = useState(() => new Animated.Value(1));
  const [seen] = useState(() => ({ value: on }));
  const reduce = useReduceMotion();
  useEffect(() => {
    if (seen.value === on) return;
    seen.value = on;
    if (!on || reduce) return;
    scale.setValue(0.8);
    Animated.spring(scale, { toValue: 1, friction: 4, tension: 180, useNativeDriver: native }).start();
  }, [on, reduce, scale, seen]);
  return scale;
}

/** 0 -> 1, forever. */
export function useLoop(duration: number) {
  const [v] = useState(() => new Animated.Value(0));
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) { v.setValue(0); return; }
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: native }));
    a.start();
    return () => a.stop();
  }, [reduce, duration, v]);
  return v;
}

/** A slow bob for the floating pieces of the intro art. */
export function Float({ children, distance = 6, duration = 3600, phase = 0, style }: { children: ReactNode; distance?: number; duration?: number; phase?: number; style?: StyleProp<ViewStyle> }) {
  const v = useLoop(duration);
  const steps = [0, 0.25, 0.5, 0.75, 1];
  const wave = steps.map((s) => Math.sin((s + phase) * Math.PI * 2) * distance);
  return <Animated.View style={[style, { transform: [{ translateY: v.interpolate({ inputRange: steps, outputRange: wave }) }] }]}>{children}</Animated.View>;
}
