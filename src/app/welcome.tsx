// First-run intro: three screens that say what the app is for, then your name. Swipe or tap through; replayable from the profile.
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useRef, useState } from "react";
import { Animated, KeyboardAvoidingView, PanResponder, Platform, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Field, Progress } from "@/components/blocks";
import { BOARD, IntroArt } from "@/components/intro-art";
import { Mark } from "@/components/logo";
import { Enter, useTween } from "@/components/motion";
import { Accent, Body, Button, Display, Press, RoundButton } from "@/components/ui";
import { policy } from "@/content/policy";
import { useStore } from "@/lib/store";
import { useAndroidBack } from "@/lib/use-android-back";
import { c } from "@/theme";

const slides = [
  { ground: c.blush, dark: false, title: "Find your", accent: "next look", text: "Browse braids, wigs and makeup. Tap the heart on anything you love and show it at your appointment." },
  { ground: c.rose, dark: true, title: "Book in", accent: "three steps", text: `Choose a style, pick an open time and confirm with a $${policy.bookingFee} booking fee that comes off your price.` },
  { ground: c.butter, dark: false, title: "Stay in", accent: "control", text: `Reminders, your prep list and easy changes. Give ${policy.freeChangeHours} hours' notice and your fee stays refundable.` },
  { ground: c.ink, dark: true, title: "One last thing,", accent: "your name?", text: "We'll fill it in when you book. Everything stays on this phone." },
];

/** One slide's colour, faded in over the ones before it. On the native thread, so mounting the next art can't make it jump. */
function Ground({ color, on }: { color: string; on: boolean }) {
  const opacity = useTween(on ? 1 : 0, 420);
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color, opacity }]} />;
}

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { contact, finishIntro } = useStore();
  const [i, setI] = useState(0);
  const slides = useContent().app.welcome;
  const [name, setName] = useState(contact.name);
  const s = slides[i];
  const last = i === slides.length - 1;
  // 320 on the 390 x 844 design. A shorter display (an Android button bar takes 48) shortens the sheet's spare room, not the art.
  const sheet = Math.max(280, Math.min(320, height - 524));
  // Scale to the space actually left above the sheet. Keep the largest measurement, so the keyboard never rescales the art.
  const [room, setRoom] = useState(0);
  const scale = Math.min(width / BOARD.width, (room || height - sheet) / 524);
  // A replay was opened on top of the app, so just close it; replacing would stack a second copy of the tabs.
  const finish = () => { finishIntro(name); if (router.canGoBack()) router.back(); else router.replace("/"); };
  const go = (n: number) => setI(Math.max(0, Math.min(slides.length - 1, n)));
  useAndroidBack(i > 0, () => go(i - 1));

  // A sideways flick moves between slides. Read the index through a ref so the responder is made once.
  const at = useRef(i);
  at.current = i;
  const [swipe] = useState(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 16 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
    onPanResponderRelease: (_, g) => { if (Math.abs(g.dx) > 56 || Math.abs(g.vx) > 0.4) go(at.current + (g.dx < 0 ? 1 : -1)); },
  }));

  return (
    <View style={{ flex: 1, backgroundColor: slides[0].ground }}>
      {slides.map((x, n) => n > 0 && <Ground key={x.accent} color={x.ground} on={i >= n} />)}
      <StatusBar style={s.dark ? "light" : "dark"} />
      <KeyboardAvoidingView behavior={Platform.OS === "web" ? undefined : "padding"} style={{ flex: 1 }} {...swipe.panHandlers}>
        <View onLayout={(e) => { const h = e.nativeEvent.layout.height; setRoom((r) => Math.max(r, h)); }} style={{ flex: 1, overflow: "hidden", alignItems: "center" }}>
          <View key={i} style={{ width: BOARD.width, height: BOARD.height, transformOrigin: "top", transform: [{ scale }] }}>
            <IntroArt slide={i} name={name} />
          </View>
        </View>

        <View style={{ position: "absolute", top: insets.top + 12, left: 24, right: 24, height: 44, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Mark size={36} inverted={s.dark} />
          {!last && (
            <Press onPress={finish} accessibilityLabel="Skip the intro" hitSlop={12} style={{ paddingLeft: 16, paddingVertical: 10 }}>
              <Body size={15} weight="semi" color={s.dark ? c.white : c.ink}>Skip</Body>
            </Press>
          )}
        </View>

        <View style={{ backgroundColor: c.white, borderTopLeftRadius: 36, borderTopRightRadius: 36, paddingTop: 26, paddingHorizontal: 24, paddingBottom: insets.bottom + 16, gap: 14, minHeight: last ? sheet + 50 : sheet }}>
          <View accessible accessibilityLabel={`Screen ${i + 1} of ${slides.length}`} style={{ flexDirection: "row", gap: 6, width: 120 }}>
            {slides.map((x, n) => <Progress key={x.accent} value={n <= i ? 1 : 0} style={{ flex: 1, height: 5 }} />)}
          </View>
          <Enter key={i} x={20} y={0} style={{ gap: 14 }}>
            <View accessibilityLiveRegion="polite" style={{ gap: 12 }}>
              <Display accessibilityRole="header">{s.title} <Accent>{s.accent}</Accent></Display>
              <Body color={c.muted} leading={1.55}>{s.text}</Body>
            </View>
            {last && <Field label="Your name" optional value={name} onChangeText={setName} autoComplete="name" placeholder="So we can say hello" returnKeyType="done" onSubmitEditing={finish} />}
          </Enter>
          <View style={{ flex: 1 }} />
          <View style={{ flexDirection: "row", gap: 10 }}>
            {i > 0 && <RoundButton icon="back" label="Previous" size={56} iconSize={22} bg={c.blush} lifted={false} onPress={() => go(i - 1)} />}
            <Button title={last ? "Get started" : "Next"} arrow onPress={last ? finish : () => go(i + 1)} style={{ flex: 1 }} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
