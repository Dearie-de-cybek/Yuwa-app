// One look, big, with its options on a sheet that slides over the photo and the booking button pinned.
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Animated, View, useWindowDimensions, type ScrollViewInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Section, Tag } from "@/components/blocks";
import { LookGrid } from "@/components/browse";
import { Heart } from "@/components/heart";
import { Icon } from "@/components/icon";
import { Enter, native, useReduceMotion } from "@/components/motion";
import { Screen } from "@/components/screen";
import { Accent, Body, Button, Display, Photo, Press, RoundButton } from "@/components/ui";
import { bySlug, fmtPrice, startingPrice } from "@/content/services";
import { feeFor } from "@/content/policy";
import { work } from "@/content/work";
import { hourRange, shortDuration } from "@/lib/format";
import { c, shadow } from "@/theme";

const close = () => (router.canGoBack() ? router.back() : router.replace("/lookbook"));
const book = (params: { collection?: string; service?: string }) => { close(); router.navigate({ pathname: "/book", params }); };

export default function Look() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const scroll = useRef<ScrollViewInstance>(null);
  const [y] = useState(() => new Animated.Value(0));
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [id]);
  const { work, bySlug } = useContent();
  const w = work.find((x) => x.id === id);
  if (!w) return <Screen title="Look" back={close} standalone><Body>That look is no longer here.</Body></Screen>;

  const service = bySlug(w.service);
  const from = service ? startingPrice(service) : null;
  const fee = feeFor(from);
  // Same category first, then the rest, so the grid is never thin.
  const more = [...work.filter((x) => x.id !== w.id && x.category === w.category), ...work.filter((x) => x.category !== w.category)].slice(0, 6);
  const photoHeight = Math.round(Math.min((400 * width) / 390, height * 0.56)); // 400 on the 390 wide design
  const words = w.title.split(" ");
  const split = words.length > 2 ? words.length - 2 : words.length - 1;

  return (
    <View style={{ flex: 1, backgroundColor: c.porcelain }}>
      {/* The photo drifts at half speed and stretches when pulled down. */}
      <Animated.View style={{ position: "absolute", left: 0, right: 0, top: 0, height: photoHeight, transform: reduce ? [] : [
        { translateY: y.interpolate({ inputRange: [-photoHeight, 0, photoHeight], outputRange: [0, 0, -photoHeight / 2], extrapolate: "clamp" }) },
        { scale: y.interpolate({ inputRange: [-photoHeight, 0], outputRange: [1.8, 1], extrapolate: "clamp" }) },
      ] }}>
        <Photo src={w.src!} alt={w.alt} width={1000} top="20%" style={{ flex: 1 }} />
      </Animated.View>

      <Animated.ScrollView ref={scroll as never} showsVerticalScrollIndicator={false} scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y } } }], { useNativeDriver: native })}
        contentContainerStyle={{ paddingTop: photoHeight - 36 }}>
        <View style={{ backgroundColor: c.porcelain, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 28, gap: 14, minHeight: height - photoHeight }}>
          <Enter key={w.id} style={{ gap: 14 }}>
            <View style={{ flexDirection: "row", gap: 6 }}>
              <Tag text={w.category} size={10} />
              {service && <Tag text={service.kicker} size={10} bg={c.butter} fg={c.ink} />}
            </View>
            <Display accessibilityRole="header">{words.slice(0, split).join(" ")} <Accent>{words.slice(split).join(" ")}</Accent></Display>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
              {service && (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Icon name="clock" size={16} color={c.rose} />
                  <Body size={13} color={c.muted}>{hourRange(service.variants).replace("–", " to ").replace(/ h$/, " hours")}</Body>
                </View>
              )}
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Icon name="tag" size={16} color={c.rose} />
                <Body size={13} color={c.muted}>{fee ? `$${fee} to book` : "No booking fee"}</Body>
              </View>
            </View>
            {service && <Body size={14} color={c.muted} leading={1.5}>{service.title}: {service.blurb.charAt(0).toLowerCase() + service.blurb.slice(1)}</Body>}
          </Enter>

          {service && (
            <View>
              {service.variants.map((x) => (
                <Press key={x.id} onPress={() => book({ service: String(x.id) })} sink={0.98} accessibilityLabel={`Book ${x.name}, ${fmtPrice(x.price)}`}
                  style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingVertical: 12, borderTopWidth: 1, borderColor: c.line }}>
                  <View style={{ flex: 1 }}>
                    <Body size={14} weight="semi">{x.name}</Body>
                    <Body size={12} color={c.muted}>{shortDuration(x.mins)}</Body>
                  </View>
                  <Display size={19} color={c.rose}>{fmtPrice(x.price)}</Display>
                </Press>
              ))}
            </View>
          )}
          {w.ref && <Body size={11} color={c.muted}>Reference photo by {w.ref.author} / Unsplash. Not Yuwa&apos;s work.</Body>}
          <View style={{ gap: 14, marginTop: 8 }}>
            <Section title="More like this" />
            <LookGrid items={more} />
          </View>
        </View>
      </Animated.ScrollView>

      {/* Once the sheet reaches the top, a plain band keeps the buttons readable over the text. */}
      <Animated.View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, height: insets.top + 64, backgroundColor: c.porcelain,
        opacity: y.interpolate({ inputRange: [photoHeight - insets.top - 120, photoHeight - insets.top - 60], outputRange: [0, 1], extrapolate: "clamp" }) }} />

      <View style={{ position: "absolute", left: 20, right: 20, top: insets.top + 10, flexDirection: "row", justifyContent: "space-between" }} pointerEvents="box-none">
        <RoundButton icon="back" label="Go back" onPress={close} bg="rgba(255,252,253,0.92)" />
        <Heart id={w.id} title={w.title} size={44} lifted />
      </View>

      <Enter y={30} style={{ flexDirection: "row", alignItems: "center", gap: 16, paddingHorizontal: 20, paddingTop: 14, paddingBottom: insets.bottom + 14, backgroundColor: c.white, borderTopWidth: 1, borderColor: c.line, boxShadow: shadow.soft }}>
        <View>
          <Body size={12} color={c.muted}>From</Body>
          <Display size={26} leading={1.2}>{fmtPrice(from)}</Display>
        </View>
        <Button title="Book this style" arrow onPress={() => book({ collection: w.service })} style={{ flex: 1 }} />
      </Enter>
    </View>
  );
}
