// Finding a style: search, filter chips and the staggered grid of looks.
import { router } from "expo-router";
import { useState, type ReactNode } from "react";
import { ScrollView, TextInput, View, type TextInputProps } from "react-native";
import { fmtPrice, startingPrice, type Collection } from "@/content/services";
import { img, serviceImage } from "@/content/images";
import type { WorkItem } from "@/content/work";
import { useContent } from "@/lib/content";
import { c, font, radius, shadow } from "@/theme";
import { Heart } from "./heart";
import { Icon } from "./icon";
import { Enter } from "./motion";
import { Body, Photo, Press, RoundButton } from "./ui";

export function SearchBar({ onFilter, filterLabel = "Search", ...p }: TextInputProps & { onFilter: () => void; filterLabel?: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 10, height: 52, borderRadius: radius.pill, backgroundColor: c.white, boxShadow: shadow.card, paddingHorizontal: 18, borderWidth: 1.5, borderColor: focused ? c.rose : "transparent" }}>
        <Icon name="search" size={20} color={c.muted} />
        <TextInput accessibilityLabel="Search styles" placeholder="Search styles, e.g. cornrows" placeholderTextColor={c.muted} returnKeyType="search" autoCorrect={false} selectionColor={c.rose} cursorColor={c.rose} {...p}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{ flex: 1, fontFamily: font.regular, fontSize: 15, color: c.ink, paddingVertical: 0, height: "100%" }} />
        {!!p.value && (
          <Press onPress={() => p.onChangeText?.("")} accessibilityLabel="Clear search" hitSlop={14}><Icon name="close" size={16} color={c.muted} /></Press>
        )}
      </View>
      <RoundButton icon="filter" label={filterLabel} onPress={onFilter} size={52} iconSize={22} bg={c.rose} color={c.white} lifted={false} />
    </View>
  );
}

export type Category = "All" | "Saved" | "Braids" | "Cornrows" | "Wigs" | "Makeup";

/** The four kinds of work, with the cover each chip shows and the services behind it. */
export const categories: Record<Exclude<Category, "All" | "Saved">, { cover: string; work: WorkItem["category"]; services: string[] }> = {
  Braids: { cover: img.honeyBraids.src, work: "Braids", services: ["goddess-boho-braids", "fulani-braids", "braids-by-size"] },
  Cornrows: { cover: img.cornrows.src, work: "Cornrows", services: ["cornrows-crochet", "fulani-braids"] },
  Wigs: { cover: serviceImage["wigs-weaves"].src, work: "Weaves & Wigs", services: ["wigs-weaves"] },
  Makeup: { cover: img.redGlam.src, work: "Makeup", services: ["makeup"] },
};

/** A scrolling row of choices that runs off the right edge. */
export function Chips<T extends string>({ options, value, onChange, tone = "rose", covers }: {
  options: (readonly [T, string])[]; value: T; onChange: (v: T) => void; tone?: "rose" | "ink";
  covers?: Partial<Record<T, string>>;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingVertical: 2 }}>
      {options.map(([key, title]) => {
        const on = key === value;
        const cover = covers?.[key];
        return (
          <Press key={key} onPress={() => onChange(key)} accessibilityState={{ selected: on }} accessibilityLabel={title}
            style={{ height: covers ? 44 : 40, flexDirection: "row", alignItems: "center", gap: 8, borderRadius: radius.pill, paddingRight: covers ? 16 : 18, paddingLeft: cover ? 5 : covers ? 20 : 18, minWidth: 56, justifyContent: "center",
              backgroundColor: on ? (tone === "ink" ? c.ink : c.rose) : c.white, borderWidth: 1, borderColor: on ? "transparent" : c.line }}>
            {cover && <Photo src={cover} alt="" width={100} style={{ width: 32, height: 32, borderRadius: 16, borderWidth: on ? 2 : 0, borderColor: c.white }} />}
            <Body size={14} weight="semi" color={on ? c.white : c.ink}>{title}</Body>
          </Press>
        );
      })}
    </ScrollView>
  );
}

const heights = { tall: 240, portrait: 215, square: 190, landscape: 160 };

function priceFrom(service: Collection | undefined) {
  const from = service ? startingPrice(service) : null;
  return from === null ? "Price at booking" : `From ${fmtPrice(from)}`;
}

/** Two staggered columns; each next photo goes to whichever column is shorter. */
export function LookGrid({ items }: { items: WorkItem[] }) {
  const { bySlug } = useContent();
  const cols: [WorkItem, number][][] = [[], []];
  const used = [0, 0];
  items.forEach((w, order) => { const i = used[0] <= used[1] ? 0 : 1; cols[i].push([w, order]); used[i] += heights[w.ratio] + 62; });
  return (
    <View style={{ flexDirection: "row", gap: 12 }}>
      {cols.map((col, i) => (
        <View key={i} style={{ flex: 1, gap: 16 }}>
          {col.map(([w, order]) => (
            <Enter key={w.id} index={order}>
              <Press onPress={() => router.push({ pathname: "/look/[id]", params: { id: w.id } })} accessibilityLabel={`View ${w.title}`} style={{ gap: 8 }}>
                <Photo src={w.image.src} alt={w.image.alt} width={500} style={{ height: heights[w.ratio], borderRadius: 20 }} />
                <View style={{ paddingHorizontal: 4 }}>
                  <Body size={14} weight="semi" numberOfLines={1}>{w.title}</Body>
                  <Body size={12} color={c.muted}>{priceFrom(bySlug(w.service))}</Body>
                </View>
              </Press>
              <View style={{ position: "absolute", right: 10, top: 10 }}><Heart id={w.id} title={w.title} /></View>
            </Enter>
          ))}
        </View>
      ))}
    </View>
  );
}

/** What to show when a filter finds nothing. */
export function Empty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <Enter style={{ alignItems: "center", gap: 10, paddingVertical: 32, paddingHorizontal: 12 }}>
      <Body size={19} weight="bold" style={{ textAlign: "center" }}>{title}</Body>
      <Body size={14} color={c.muted} style={{ textAlign: "center", marginBottom: 8 }}>{text}</Body>
      {children}
    </Enter>
  );
}
