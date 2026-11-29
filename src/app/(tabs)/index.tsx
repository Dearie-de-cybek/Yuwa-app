// Home as a bento board: the big tile is what to do next, the rest are doors into the app.
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { Board, Col, Cols, ColourTile, GAP, Masonry, PhotoTile, SearchBar } from "@/components/bento";
import { Section } from "@/components/blocks";
import { Icon } from "@/components/icon";
import { Screen } from "@/components/screen";
import { Sticker } from "@/components/sticker";
import { Body, Display, Label, Press } from "@/components/ui";
import type { Service as Collection } from "@/content/model";
import { fmtPrice, startingPrice } from "@/content/services";
import type { WorkItem } from "@/content/work";
import { useContent } from "@/lib/content";
import { prettyDate, t12 } from "@/lib/format";
import { useStore } from "@/lib/store";
import { isUpcoming, soonestFirst, useRefreshVisits } from "@/lib/visits";
import { c } from "@/theme";

const book = (params?: { collection?: string; service?: string }) => router.navigate({ pathname: "/book", params });

/** A service collection as a photo tile with its starting price. */
function Service({ col, height }: { col?: Collection; height: number }) {
  if (!col) return null;
  const from = startingPrice(col);
  return <PhotoTile src={col.image.src} title={col.title} hint={from !== null ? `From ${fmtPrice(from)}  →` : "See options  →"} height={height} onPress={() => book({ collection: col.slug })} />;
}

export default function Home() {
  const { visits, saved, contact } = useStore();
  const { refreshing, pull } = useRefreshVisits();
  const { app, settings, book: page, home, collections, work, referencePhotos, findVariant } = useContent();
  const pick = (...at: number[]) => at.map((i) => work[i]).filter((w): w is WorkItem => !!w);
  const [query, setQuery] = useState("");
  const upcoming = visits.filter(isUpcoming).sort(soonestFirst);
  const next = upcoming[0];
  const nextService = next && findVariant(next.serviceId);
  const first = contact.name.trim().split(/\s+/)[0];
  const savedLooks = work.filter((w) => saved.includes(w.id));

  const search = () => {
    if (!query.trim()) return;
    router.navigate({ pathname: "/lookbook", params: { q: query.trim() } });
    setQuery("");
  };

  return (
    <Screen title={first ? `Hi, ${first}` : "Welcome to Yuwa"} subtitle={app.homeGreeting} refreshing={refreshing} onRefresh={pull}
      below={<View style={{ paddingHorizontal: 16, paddingTop: 12 }}><SearchBar value={query} onChangeText={setQuery} onSubmitEditing={search} /></View>}>
      <View style={{ gap: GAP }}>
        {next && nextService ? (
          <PhotoTile large height={300} src={nextService.collection.image.src}
            badge={next.status === "pending" ? "Pay to confirm" : "Your next visit"}
            title={`${prettyDate(next.date)}, ${t12(next.time)}`}
            hint={next.status === "pending" ? `Finish booking: pay $${next.charge ?? next.fee}  →` : "Prep, move or cancel  →"}
            onPress={() => router.push({ pathname: "/visit/[ref]", params: { ref: next.ref } })} />
        ) : (
          <PhotoTile large height={320} src={app.startImage.src} badge={app.startBadge} title={app.startTitle}
            hint={`Style → time → $${settings.bookingFee} fee, off your price  →`} onPress={() => book()} />
        )}

        <Cols>
          <Col><Service col={collections[0]} height={250} /></Col>
          <Col>
            <ColourTile tone="butter" height={150} title="Free consult" hint="15 min, no fee" onPress={() => book({ service: String(page.consultServiceId) })} art={<Sticker size={68} />} />
            <ColourTile tone="ink" height={90} title="My visits" hint={`${upcoming.length} upcoming`} onPress={() => router.navigate("/visits")} />
          </Col>
        </Cols>

        <Cols>
          <Col><Service col={collections[1]} height={190} /></Col>
          <Col><Service col={collections[5]} height={190} /></Col>
        </Cols>

        <Press onPress={() => router.navigate({ pathname: "/lookbook", params: { filter: saved.length ? "Saved" : "All" } })} accessibilityLabel="Your saved looks"
          style={{ backgroundColor: c.white, borderRadius: 28, padding: 8, borderWidth: 1.5, borderColor: c.blush }}>
          <Board photos={(savedLooks.length ? savedLooks : pick(5, 2, 7)).map((w) => w.image.src)} />
          <View style={{ flexDirection: "row", alignItems: "center", padding: 10, gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Display size={20}>{savedLooks.length ? "Your saved looks" : "Start your board"}</Display>
              <Body size={12} color={c.muted}>{savedLooks.length ? `${savedLooks.length} saved for your appointment` : "Tap a heart on any look to save it"}</Body>
            </View>
            <Icon name="next" color={c.rose} />
          </View>
        </Press>

        <Cols>
          <Col>
            <ColourTile tone="rose" height={150} title="How booking works" hint={`Refund if you cancel ${settings.freeChangeHours}h ahead`} onPress={() => router.push("/guide")} art={<Icon name="info" color={c.butter} size={30} />} />
            <Service col={collections[2]} height={170} />
          </Col>
          <Col>
            <Service col={collections[4]} height={230} />
            <Service col={collections[3]} height={90} />
          </Col>
        </Cols>
      </View>

      <Section title="Fresh looks" action="All looks" onAction={() => router.navigate({ pathname: "/lookbook", params: { filter: "All" } })} />
      <Masonry items={pick(1, 13, 19, 10, 11, 8)} />

      <Section title={home.storyTitle} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: GAP }}>
        {home.chapters.map((ch, i) => (
          <View key={`${ch.when}-${i}`} style={{ width: 220 }}>
            <PhotoTile height={270} src={ch.image.src} badge={ch.when} title={`${ch.title} ${ch.accent}`} onPress={() => router.push("/guide")} />
          </View>
        ))}
      </ScrollView>
      {referencePhotos && <Label size={9} color={c.muted} style={{ textAlign: "center" }}>Reference photos, not Yuwa&apos;s own work</Label>}
    </Screen>
  );
}
