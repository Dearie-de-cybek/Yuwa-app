// The four intro illustrations, laid out on a fixed 390 x 560 board and scaled to the phone.
import type { ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { img } from "@/content/images";
import { useContent } from "@/lib/content";
import { fmtPrice, startingPrice } from "@/content/services";
import { c, shadow } from "@/theme";
import { Check } from "./blocks";
import { Icon, Sparkle } from "./icon";
import { Mark } from "./logo";
import { Enter, Float } from "./motion";
import { Sticker } from "./sticker";
import { Body, Display, Label, Photo } from "./ui";

export const BOARD = { width: 390, height: 560 };

/** Text inside the art keeps its size, so the layout never breaks with large system fonts. */
const T = (p: React.ComponentProps<typeof Body>) => <Body allowFontScaling={false} {...p} />;

/** One piece of the board: placed, tilted, dropped in on its turn, then gently bobbing. */
function Piece({ at, tilt = 0, order, bob = 0, children }: { at: ViewStyle; tilt?: number; order: number; bob?: number; children: ReactNode }) {
  const body = <View style={tilt ? { transform: [{ rotate: `${tilt}deg` }] } : undefined}>{children}</View>;
  return (
    <Enter index={order} delay={80} y={22} scale={0.92} style={[{ position: "absolute" }, at]}>
      {bob ? <Float distance={bob} phase={order * 0.23}>{body}</Float> : body}
    </Enter>
  );
}

const Star = ({ left, top, size, color, order, tilt }: { left: number; top: number; size: number; color?: string; order: number; tilt?: number }) => (
  <Piece at={{ left, top }} order={order} bob={4} tilt={tilt}><Sparkle size={size} color={color} /></Piece>
);

function Card({ src, caption, width, height }: { src: string; caption: string; width: number; height: number }) {
  return (
    <View style={{ width, height, borderRadius: 26, borderWidth: 5, borderColor: c.white, overflow: "hidden", boxShadow: shadow.float, backgroundColor: c.dusty }}>
      <Photo src={src} alt="" width={500} style={{ flex: 1 }} />
      <View style={{ position: "absolute", left: 10, bottom: 10, backgroundColor: "rgba(255,252,253,0.86)", borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}>
        <T size={10} weight="semi">{caption}</T>
      </View>
    </View>
  );
}

function Looks() {
  const { bySlug } = useContent();
  const braids = bySlug("goddess-boho-braids");
  return (
    <>
      <Enter y={40} style={{ position: "absolute", left: 45, top: 120, width: 300, height: 440 }}>
        <View style={{ flex: 1, borderTopLeftRadius: 150, borderTopRightRadius: 150, backgroundColor: c.dusty, opacity: 0.55 }} />
      </Enter>
      <Piece at={{ left: 26, top: 196 }} tilt={-11} order={2}><Card src={img.honeyBraids.src} caption="Honey braids" width={140} height={196} /></Piece>
      <Piece at={{ left: 224, top: 196 }} tilt={11} order={3}><Card src={img.flowers.src} caption="Blossom glam" width={140} height={196} /></Piece>
      <Piece at={{ left: 110, top: 150 }} order={1} bob={4}><Card src={img.goddess.src} caption="Long braids, beads" width={170} height={250} /></Piece>
      <Piece at={{ left: 28, top: 132 }} order={5} bob={6}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: c.white, borderRadius: 999, padding: 8, paddingRight: 14, boxShadow: shadow.float }}>
          <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: c.rose, alignItems: "center", justifyContent: "center" }}><Icon name="heart" size={16} color={c.white} filled /></View>
          <T size={13} weight="bold">Saved to your board</T>
        </View>
      </Piece>
      <Piece at={{ right: 22, top: 420 }} order={6} bob={5}>
        <View style={{ backgroundColor: c.ink, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, boxShadow: shadow.float }}>
          <T size={12} weight="semi" color={c.pink}>Goddess &amp; Boho</T>
          <T size={15} weight="bold" color={c.porcelain}>From {fmtPrice(braids ? startingPrice(braids) : null)}</T>
        </View>
      </Piece>
      <Star left={318} top={128} size={22} order={4} />
      <Star left={40} top={450} size={16} order={6} tilt={20} />
      <Star left={300} top={500} size={12} order={7} color={c.berry} />
    </>
  );
}

const Num = ({ n, bg, fg, size = 34 }: { n: number; bg: string; fg: string; size?: number }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: "center", justifyContent: "center" }}><T size={size === 26 ? 13 : 15} weight="heavy" color={fg}>{n}</T></View>
);

function Booking() {
  const { settings } = useContent();
  const tile = { backgroundColor: c.white, borderRadius: 20, boxShadow: shadow.float } as const;
  return (
    <>
      <Enter y={0} scale={0.8} style={{ position: "absolute", left: 30, top: 125 }}>
        <Svg width={330} height={330}><Circle cx={165} cy={165} r={164} fill="none" stroke="rgba(255,226,131,0.5)" strokeWidth={2} strokeDasharray="6 6" /></Svg>
      </Enter>
      <Piece at={{ left: 110, top: 205 }} order={0}><Sticker size={170} /></Piece>
      <Piece at={{ left: 22, top: 128 }} tilt={-4} order={1} bob={5}>
        <View style={[tile, { flexDirection: "row", alignItems: "center", gap: 10, padding: 10, paddingRight: 14 }]}>
          <Num n={1} bg={c.blush} fg={c.rose} />
          <View><T size={11} color={c.muted}>Choose a</T><T size={14} weight="bold">Style</T></View>
        </View>
      </Piece>
      <Piece at={{ right: 18, top: 236 }} tilt={4} order={3} bob={6}>
        <View style={[tile, { padding: 12, gap: 8 }]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Num n={2} bg={c.blush} fg={c.rose} size={26} /><T size={14} weight="bold">Pick a time</T></View>
          <View style={{ flexDirection: "row", gap: 6 }}>
            <View style={{ backgroundColor: c.blush, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 }}><T size={12} weight="semi">9:00</T></View>
            <View style={{ backgroundColor: c.rose, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 }}><T size={12} weight="bold" color={c.white}>10:00</T></View>
          </View>
        </View>
      </Piece>
      <Piece at={{ left: 34, top: 410 }} tilt={-3} order={5} bob={5}>
        <View style={[tile, { backgroundColor: c.butter, flexDirection: "row", alignItems: "center", gap: 10, padding: 12, paddingRight: 16 }]}>
          <Num n={3} bg={c.ink} fg={c.butter} />
          <View><T size={14} weight="bold">${settings.bookingFee} to confirm</T><T size={11}>comes off your price</T></View>
        </View>
      </Piece>
      <Star left={300} top={150} size={20} order={2} color={c.butter} />
      <Star left={58} top={330} size={14} order={4} color={c.pink} tilt={15} />
      <Star left={320} top={470} size={14} order={6} color={c.butter} tilt={30} />
    </>
  );
}

function Control() {
  const prep: [string, boolean][] = [["Hair washed and blown out", true], ["No oils or leave-in", true], ["Note extension colour", false]];
  return (
    <>
      <Enter y={0} scale={0.7} style={{ position: "absolute", left: -60, top: 150, width: 260, height: 260 }}>
        <View style={{ flex: 1, borderRadius: 130, backgroundColor: c.honey, opacity: 0.6 }} />
      </Enter>
      <Piece at={{ left: 40, top: 236 }} tilt={-3} order={2}>
        <View style={{ width: 250, backgroundColor: c.white, borderRadius: 24, padding: 8, boxShadow: shadow.float }}>
          <Photo src={img.brickBraids.src} alt="" width={500} top="20%" style={{ height: 110, borderRadius: 18 }} />
          <View style={{ position: "absolute", left: 16, top: 16, backgroundColor: c.porcelain, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, alignItems: "center" }}>
            <Display size={18} allowFontScaling={false}>4</Display><Label size={8} color={c.rose} allowFontScaling={false}>Dec</Label>
          </View>
          <View style={{ position: "absolute", right: 16, top: 16, backgroundColor: c.ink, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 }}><Label size={8} color={c.porcelain} allowFontScaling={false}>Confirmed</Label></View>
          <T size={14} weight="bold" style={{ paddingHorizontal: 6, paddingTop: 8 }}>Mid back, medium</T>
          <T size={12} color={c.muted} style={{ paddingHorizontal: 6, paddingBottom: 6 }}>Fri 4 Dec · 10:00 am</T>
        </View>
      </Piece>
      <Piece at={{ left: 24, right: 24, top: 122 }} order={1} bob={4}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: c.white, borderRadius: 22, padding: 12, boxShadow: shadow.float }}>
          <Mark size={38} />
          <View style={{ flex: 1 }}>
            <T size={12} color={c.muted}>Yuwa · Reminder</T>
            <T size={14} weight="bold">Tomorrow at 10:00 am</T>
            <T size={12} color={c.muted} numberOfLines={1}>Goddess braids. Your prep list is ready.</T>
          </View>
          <T size={11} color={c.muted} style={{ alignSelf: "flex-start" }}>now</T>
        </View>
      </Piece>
      <Piece at={{ right: 22, top: 380 }} tilt={4} order={4} bob={5}>
        <View style={{ width: 204, backgroundColor: c.white, borderRadius: 20, padding: 14, gap: 8, boxShadow: shadow.float }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}><T size={13} weight="bold">Your prep</T><T size={12} weight="bold" color={c.rose}>2/3</T></View>
          {prep.map(([text, done]) => (
            <View key={text} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Check on={done} size={18} />
              <T size={11} color={done ? c.muted : c.ink} style={{ flex: 1, textDecorationLine: done ? "line-through" : "none" }}>{text}</T>
            </View>
          ))}
        </View>
      </Piece>
      <Piece at={{ left: 34, top: 470 }} order={5} bob={6}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: c.ink, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10, boxShadow: shadow.float }}>
          <Icon name="reschedule" size={16} color={c.butter} /><T size={13} weight="bold" color={c.porcelain}>Reschedule</T>
        </View>
      </Piece>
      <Star left={330} top={250} size={18} order={3} />
      <Star left={28} top={410} size={12} order={6} tilt={20} />
    </>
  );
}

function Hello({ name }: { name: string }) {
  const ring = (size: number, style: ViewStyle, order: number) => (
    <Enter index={order} y={0} scale={0.6} style={{ position: "absolute", left: 195 - size / 2, top: 300 - size / 2, width: size, height: size }}>
      <View style={[{ flex: 1, borderRadius: size / 2 }, style]} />
    </Enter>
  );
  const first = name.trim().split(/\s+/)[0];
  return (
    <>
      {ring(340, { borderWidth: 1.5, borderColor: "rgba(252,144,188,0.25)" }, 2)}
      {ring(250, { borderWidth: 1.5, borderColor: "rgba(252,144,188,0.4)" }, 1)}
      {ring(160, { backgroundColor: "rgba(252,144,188,0.16)" }, 0)}
      <Piece at={{ left: 139, top: 244 }} order={0}><Mark size={112} /></Piece>
      <Piece at={{ left: 36, top: 168 }} tilt={-4} order={3} bob={5}>
        <View style={{ maxWidth: 240, backgroundColor: c.white, borderRadius: 20, borderBottomLeftRadius: 6, paddingHorizontal: 16, paddingVertical: 10, boxShadow: shadow.float }}>
          <T size={15} weight="bold" numberOfLines={1}>{first ? `Hi, ${first}` : "Hi there"}</T>
        </View>
      </Piece>
      <Piece at={{ right: 30, top: 380 }} tilt={3} order={5} bob={6}>
        <View style={{ backgroundColor: c.butter, borderRadius: 20, borderBottomRightRadius: 6, paddingHorizontal: 16, paddingVertical: 10, boxShadow: shadow.float }}>
          <T size={14} weight="bold">Welcome to Yuwa</T>
        </View>
      </Piece>
      <Star left={310} top={170} size={18} order={4} color={c.pink} />
      <Star left={60} top={420} size={14} order={6} color={c.butter} tilt={25} />
      <Star left={200} top={470} size={10} order={7} color={c.pink} />
    </>
  );
}

export function IntroArt({ slide, name }: { slide: number; name: string }) {
  return (
    <View style={BOARD} aria-hidden importantForAccessibility="no-hide-descendants">
      {slide === 0 ? <Looks /> : slide === 1 ? <Booking /> : slide === 2 ? <Control /> : <Hello name={name} />}
    </View>
  );
}
