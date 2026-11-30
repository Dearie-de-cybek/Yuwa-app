// A floating ink bar. The tab you are on opens into a rose pill with its name.
import type { ComponentProps } from "react";
import type { Tabs } from "expo-router/js-tabs";
import { useEffect, useState } from "react";
import { Animated, Keyboard, Pressable, View } from "react-native";
import { NAV_HEIGHT, c, radius, shadow } from "@/theme";
import { Icon, type IconName } from "./icon";
import { useTween } from "./motion";
import { useNavGap } from "./screen";
import { Body, tap } from "./ui";

type BarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

const icons: Record<string, IconName> = { index: "home", lookbook: "heart", book: "plus", visits: "receipt", profile: "user" };

// Only transform and opacity move, on the native thread, so a screen mounting for the first time can't freeze the pill.
function Item({ icon, title, active, badge, onPress }: { icon: IconName; title: string; active: boolean; badge?: number; onPress: () => void }) {
  const open = useTween(active ? 1 : 0, 240);
  const from = (n: number, end: number) => open.interpolate({ inputRange: [0, 1], outputRange: [n, end] });
  return (
    <Pressable onPress={() => { tap(); onPress(); }} accessibilityRole="tab" accessibilityState={{ selected: active }}
      accessibilityLabel={badge ? `${title}, ${badge} upcoming` : title} hitSlop={4}>
      <View style={{ height: 48, minWidth: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: 14 }}>
        <Animated.View style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, borderRadius: radius.pill, backgroundColor: c.rose, opacity: open, transform: [{ scale: from(0.7, 1) }] }} />
        <Icon name={icon} color={active ? c.white : c.navIdle} size={active ? 20 : 22} />
        {active && (
          <Animated.View style={{ paddingLeft: 8, opacity: open, transform: [{ translateX: from(-6, 0) }] }}>
            <Body size={13} weight="semi" color={c.white} numberOfLines={1}>{title}</Body>
          </Animated.View>
        )}
        {!!badge && !active && <View style={{ position: "absolute", top: 10, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: c.rose, borderWidth: 1.5, borderColor: c.ink }} />}
      </View>
    </Pressable>
  );
}

export function TabBar({ state, descriptors, emitter, navigateToTab }: BarProps) {
  const gap = useNavGap();
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", () => setTyping(true));
    const hide = Keyboard.addListener("keyboardDidHide", () => setTyping(false));
    return () => { show.remove(); hide.remove(); };
  }, []);

  // A screen can ask for the whole display, as the later booking steps do.
  const style = descriptors[state.routes[state.index].key].options.tabBarStyle as { display?: string } | undefined;
  const away = typing || style?.display === "none";
  const slide = useTween(away ? 1 : 0, 260);

  return (
    <Animated.View pointerEvents={away ? "none" : "auto"} accessibilityElementsHidden={away} importantForAccessibility={away ? "no-hide-descendants" : "auto"}
      style={{ position: "absolute", left: 16, right: 16, bottom: gap, height: NAV_HEIGHT, borderRadius: radius.pill, backgroundColor: c.ink, boxShadow: shadow.nav,
        flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8,
        opacity: slide.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
        transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [0, NAV_HEIGHT + gap] }) }] }}>
      {state.routes.map((route, i) => {
        const { title, tabBarBadge } = descriptors[route.key].options;
        const active = state.index === i;
        return (
          <Item key={route.key} icon={icons[route.name] ?? "home"} title={title ?? route.name} active={active} badge={typeof tabBarBadge === "number" ? tabBarBadge : undefined}
            onPress={() => {
              const e = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
              if (!active && !e.defaultPrevented) navigateToTab(route.key);
            }} />
        );
      })}
    </Animated.View>
  );
}
