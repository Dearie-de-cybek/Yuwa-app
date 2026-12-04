// Home: a greeting, search, the way into booking, then services and fresh looks.
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { Section, card } from "@/components/blocks";
import { Chips, Empty, LookGrid, SearchBar, categories, type Category } from "@/components/browse";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { Enter } from "@/components/motion";
import { Screen, initials } from "@/components/screen";
import { Sticker } from "@/components/sticker";
import { Accent, Body, Display, Label, Photo, Press, RoundButton } from "@/components/ui";
import { img } from "@/content/images";
import { fmtPrice, startingPrice } from "@/content/services";
import type { Service } from "@/content/model";
import type { WorkItem } from "@/content/work";
import { useContent } from "@/lib/content";
import { dateParts, hourRange, t12 } from "@/lib/format";
import { useStore, type Visit } from "@/lib/store";
import { checkoutAmount } from "@/lib/visit-payment";
import { isUpcoming, soonestFirst, useRefreshVisits } from "@/lib/visits";
import { c, radius, shadow } from "@/theme";

const book = (params?: { collection?: string; service?: string }) => router.navigate({ pathname: "/book", params });
const CONSULT = "59433565";
const featuredLookOrder = [1, 12, 9, 8, 0, 5, 3, 7];

function NextVisit({ visit }: { visit: Visit }) {
  const { findVariant } = useContent();
  const v = findVariant(visit.serviceId);
  if (!v) return null;
  const p = dateParts(visit.date);
  const prep = v.collection.prep.length;
  return (
    <Press onPress={() => router.push({ pathname: "/visit/[ref]", params: { ref: visit.ref } })} accessibilityLabel={`Your next visit, ${p.dow} ${p.day} ${p.month}, ${v.name}`}
      style={[card, { flexDirection: "row", alignItems: "center", gap: 14, padding: 12 }]}>
      <View style={{ width: 58, height: 64, borderRadius: 16, backgroundColor: c.blush, alignItems: "center", justifyContent: "center" }}>
        <Label size={9} color={c.rose}>{p.dow}</Label>
        <Display size={24} leading={1.12}>{p.day}</Display>
        <Label size={9} color={c.muted}>{p.month}</Label>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Label size={9} color={c.rose}>{visit.status === "pending" ? "Pay to confirm" : "Your next visit"}</Label>
        <Body size={15} weight="semi" numberOfLines={1}>{v.name}</Body>
        <Body size={12} color={c.muted} numberOfLines={1}>
          {t12(visit.time)} · {visit.status === "pending" ? `$${checkoutAmount(visit)} due` : `prep ${visit.prepDone.length} of ${prep} done`}
        </Body>
      </View>
      <Icon name="next" color={c.muted} size={20} />
    </Press>
  );
}

function ServiceCard({ col }: { col: Service }) {
  const from = startingPrice(col);
  return (
    <Press onPress={() => book({ collection: col.slug })} accessibilityLabel={`${col.title}, from ${fmtPrice(from)}`} style={[card, { width: 200, padding: 8, gap: 10 }]}>
      <Photo src={col.image.src} alt="" width={400} style={{ height: 150, borderRadius: 18 }} />
      <View style={{ paddingHorizontal: 6, paddingBottom: 6, gap: 6 }}>
        <Body size={15} weight="semi" numberOfLines={1}>{col.title}</Body>
        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
          <View>
            <Body size={12} color={c.muted}>From</Body>
            <Display size={20} color={c.rose}>{fmtPrice(from)}</Display>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingBottom: 3 }}>
            <Icon name="clock" size={14} color={c.muted} />
            <Body size={12} color={c.muted}>{hourRange(col.variants)}</Body>
          </View>
        </View>
      </View>
    </Press>
  );
}

export default function Home() {
  const { visits, contact } = useStore();
  const { refreshing, pull } = useRefreshVisits();
  const { collections, work } = useContent();
  const featuredLooks = featuredLookOrder.map((i) => work[i]).filter((w): w is WorkItem => !!w);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("All");
  const upcoming = visits.filter(isUpcoming).sort(soonestFirst);
  const next = upcoming[0];
  const first = contact.name.trim().split(/\s+/)[0];
  const letters = initials(contact.name);
  const pick = category === "All" || category === "Saved" ? null : categories[category];
  const services = collections.filter((col) => col.slug !== "care-consultation" && (!pick || pick.services.includes(col.slug)));
  const looks = (pick ? work.filter((w) => w.category === pick.work) : featuredLooks).slice(0, 8);
  const lookbook = () => router.navigate({ pathname: "/lookbook", params: { filter: category } });

  const search = () => {
    router.navigate({ pathname: "/lookbook", params: query.trim() ? { q: query.trim() } : { filter: "All" } });
    setQuery("");
  };

  return (
    <Screen refreshing={refreshing} onRefresh={pull} gap={22}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Logo size={40} />
        <View style={{ flexDirection: "row", gap: 10 }}>
          <RoundButton icon="bell" label={next ? "Reminders: you have a visit coming up" : "Your visits"} onPress={() => (next ? router.push({ pathname: "/visit/[ref]", params: { ref: next.ref } }) : router.navigate("/visits"))}>
            {!!next && <View style={{ position: "absolute", top: 10, right: 11, width: 9, height: 9, borderRadius: 5, backgroundColor: c.rose, borderWidth: 1.5, borderColor: c.white }} />}
          </RoundButton>
          <Press onPress={() => router.navigate("/profile")} accessibilityLabel="Open your profile" sink={0.92}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.butter, alignItems: "center", justifyContent: "center" }}>
            {letters ? <Label size={13}>{letters}</Label> : <Icon name="user" size={20} />}
          </Press>
        </View>
      </View>

      <Enter>
        <Display accessibilityRole="header">{first ? `Hi, ${first}` : "Hi there"}</Display>
        <Display><Accent>what’s the look</Accent> this time?</Display>
      </Enter>

      <Enter index={1}>
        <SearchBar value={query} onChangeText={setQuery} onSubmitEditing={search} onFilter={search} filterLabel="Search the lookbook" />
      </Enter>

      <Enter index={2}>
        <Press onPress={() => book()} accessibilityLabel="Book your next look" sink={0.98}
          style={{ height: 196, borderRadius: 28, backgroundColor: c.ink, overflow: "hidden", flexDirection: "row" }}>
          <View style={{ flex: 1, paddingVertical: 22, paddingLeft: 22, justifyContent: "space-between", zIndex: 1 }}>
            <View style={{ gap: 8 }}>
              <Label color={c.butter}>Book in three steps</Label>
              <Display size={28} color={c.porcelain} leading={1.16}>Book your{"\n"}<Accent color={c.pink}>next look</Accent></Display>
            </View>
            <View style={{ alignSelf: "flex-start", height: 44, paddingLeft: 18, paddingRight: 6, borderRadius: radius.pill, backgroundColor: c.butter, flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Body size={14} weight="bold">Book now</Body>
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c.ink, alignItems: "center", justifyContent: "center" }}><Icon name="arrow" color={c.butter} size={16} /></View>
            </View>
          </View>
          <Photo src={img.braidBun.src} alt={img.braidBun.alt} width={400} top="20%" style={{ width: "42%", height: "100%", borderTopLeftRadius: 80, borderBottomLeftRadius: 80 }} />
          <View style={{ position: "absolute", left: "47%", bottom: -18 }} pointerEvents="none"><Sticker size={84} /></View>
        </Press>
      </Enter>

      {next && <Enter index={3}><NextVisit visit={next} /></Enter>}

      <View style={{ gap: 14 }}>
        <Section title="Browse by style" action="See all" onAction={lookbook} />
        <Chips<Category> value={category} onChange={setCategory} options={[["All", "All"], ["Braids", "Braids"], ["Cornrows", "Cornrows"], ["Wigs", "Wigs"], ["Makeup", "Makeup"]]}
          covers={Object.fromEntries(Object.entries(categories).map(([k, v]) => [k, v.cover]))} />
      </View>

      <View style={{ gap: 10 }}>
        <Section title="Popular services" action="All services" onAction={() => book()} />
        <ScrollView key={category} horizontal showsHorizontalScrollIndicator={false} decelerationRate="fast" snapToInterval={212}
          style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 14 }}>
          {services.map((col, i) => <Enter key={col.slug} index={i} y={0} x={18}><ServiceCard col={col} /></Enter>)}
        </ScrollView>
      </View>

      <Press onPress={() => book({ service: CONSULT })} accessibilityLabel="Free 15-minute consult"
        style={{ flexDirection: "row", alignItems: "center", gap: 14, padding: 16, borderRadius: radius.card, backgroundColor: c.butter, marginTop: -8, boxShadow: shadow.soft }}>
        <Icon name="chat" size={26} />
        <View style={{ flex: 1 }}>
          <Body size={15} weight="bold">Not sure what suits you?</Body>
          <Body size={13}>Free 15-minute consult, no booking fee</Body>
        </View>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.ink, alignItems: "center", justifyContent: "center" }}><Icon name="arrow" color={c.butter} size={18} /></View>
      </Press>

      <View style={{ gap: 14 }}>
        <Section title="Fresh looks" action="Lookbook" onAction={lookbook} />
        {looks.length ? <LookGrid key={category} items={looks} /> : <Empty title="No looks here yet" text="Try another style." />}
        <Body size={11} color={c.muted} style={{ textAlign: "center" }}>Reference photos for mood, not Yuwa&apos;s own work.</Body>
      </View>
    </Screen>
  );
}
