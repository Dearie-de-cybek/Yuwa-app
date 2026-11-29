// Every screen has the same frame: a heading that scrolls with the content, and an optional floating action.
import { router } from "expo-router";
import type { ReactNode, Ref } from "react";
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, View, type ScrollViewInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NAV_HEIGHT, c } from "@/theme";
import { Enter } from "./motion";
import { Body, Display, RoundButton } from "./ui";

export const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));
export const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");

/** How far the floating tab bar sits above the bottom edge. */
export const useNavGap = () => Math.max(useSafeAreaInsets().bottom, 6) + 8;

type Props = {
  title?: string; subtitle?: string; eyebrow?: string;
  /** Shows a round back button beside a smaller title. */
  back?: () => void;
  right?: ReactNode;
  /** Pinned at the bottom: the one thing to do next. It floats over the content. */
  footer?: ReactNode;
  /** Height of that footer, so content can scroll clear of it. */
  footerSpace?: number;
  /** True on screens without the tab bar. */
  standalone?: boolean;
  scrollRef?: Ref<ScrollViewInstance>;
  refreshing?: boolean; onRefresh?: () => void;
  gap?: number;
  children: ReactNode;
};

export function Screen({ title, subtitle, eyebrow, back, right, footer, footerSpace = 96, standalone, scrollRef, refreshing = false, onRefresh, gap = 16, children }: Props) {
  const insets = useSafeAreaInsets();
  const navGap = useNavGap();
  const floor = standalone ? insets.bottom + 12 : navGap + NAV_HEIGHT + 12;
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "web" ? undefined : "padding"} style={{ flex: 1, backgroundColor: c.porcelain }}>
      {/* The footer is placed against this box, which shrinks for the keyboard, so it rides above it. */}
      <View style={{ flex: 1 }}>
        <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ flex: 1, marginTop: insets.top }}
          refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.rose} colors={[c.rose]} /> : undefined}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, gap, paddingBottom: floor + (footer ? footerSpace : 0) + 12 }}>
          {!!title && (
            <View style={{ flexDirection: "row", alignItems: back ? "center" : "flex-end", gap: 12 }}>
              {back && <RoundButton icon="back" label="Go back" onPress={back} />}
              <View style={{ flex: 1 }}>
                {!!eyebrow && <Body size={13} weight="semi" color={c.rose}>{eyebrow}</Body>}
                <Display size={back ? 22 : 30} accessibilityRole="header">{title}</Display>
                {!!subtitle && <Body size={back ? 12 : 13} color={c.muted}>{subtitle}</Body>}
              </View>
              {right}
            </View>
          )}
          {children}
        </ScrollView>
        {footer && (
          <Enter y={24} style={{ position: "absolute", left: 12, right: 12, bottom: floor }}>{footer}</Enter>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
