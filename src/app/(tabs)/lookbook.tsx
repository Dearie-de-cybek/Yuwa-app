// Discovery: search, category chips, service filter and a staggered grid.
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Chips, Empty, LookGrid, SearchBar, categories, type Category } from "@/components/browse";
import { Icon } from "@/components/icon";
import { Enter } from "@/components/motion";
import { Screen } from "@/components/screen";
import { Body, Button, Press } from "@/components/ui";
import { useContent } from "@/lib/content";
import { useStore } from "@/lib/store";
import { c, radius } from "@/theme";

const names = ["All", "Saved", ...Object.keys(categories)] as Category[];
const toCategory = (value: string | undefined): Category =>
  names.find((n) => n === value) ?? (Object.entries(categories).find(([, v]) => v.work === value)?.[0] as Category | undefined) ?? "All";

export default function Lookbook() {
  const params = useLocalSearchParams<{ filter?: string; q?: string }>();
  const { saved } = useStore();
  const { work, bySlug } = useContent();
  const services = [...new Set(work.map((w) => w.service))];
  const [filter, setFilter] = useState<Category>("All");
  const [query, setQuery] = useState("");
  const [service, setService] = useState("any");
  const [narrowing, setNarrowing] = useState(false);

  useEffect(() => {
    if (!params.filter && !params.q) return;
    setFilter(toCategory(params.filter));
    setQuery(params.q ?? "");
    setService("any");
    setNarrowing(false);
    router.setParams({ filter: undefined, q: undefined });
  }, [params.filter, params.q]);

  // Every typed word must appear somewhere in the look's name, category or service.
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const items = work
    .filter((w) => (filter === "All" ? true : filter === "Saved" ? saved.includes(w.id) : w.category === categories[filter].work))
    .filter((w) => service === "any" || w.service === service)
    .filter((w) => {
      const text = `${w.title} ${w.category} ${bySlug(w.service)?.title ?? ""}`.toLowerCase();
      return words.every((x) => text.includes(x));
    });
  const reset = () => { setFilter("All"); setQuery(""); setService("any"); };

  return (
    <Screen title="Lookbook" subtitle={`${items.length} ${items.length === 1 ? "look" : "looks"} · tap one to book it`} gap={18}
      right={
        <Press onPress={() => setFilter(filter === "Saved" ? "All" : "Saved")} accessibilityLabel={`${saved.length} saved looks`} accessibilityState={{ selected: filter === "Saved" }}
          style={{ height: 44, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: filter === "Saved" ? c.rose : c.blush, flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Icon name="heart" size={18} filled color={filter === "Saved" ? c.white : c.rose} />
          <Body size={14} weight="bold" color={filter === "Saved" ? c.white : c.rose}>{saved.length}</Body>
        </Press>
      }>
      <SearchBar value={query} onChangeText={setQuery} filterLabel={narrowing ? "Hide service filter" : "Filter by service"}
        onFilter={() => { setNarrowing(!narrowing); setService("any"); }} />
      <Chips<Category> tone="ink" value={filter} onChange={setFilter}
        options={names.map((n) => [n, n === "Saved" && saved.length ? `Saved · ${saved.length}` : n] as const)} />
      {narrowing && (
        <Enter y={-8} style={{ gap: 8 }}>
          <Body size={12} weight="semi" color={c.muted}>Service</Body>
          <Chips value={service} onChange={setService} options={[["any", "Any service"], ...services.map((s) => [s, bySlug(s)?.title ?? s] as [string, string])]} />
        </Enter>
      )}
      {items.length === 0 ? (
        <Empty title={filter === "Saved" && !saved.length ? "Nothing saved yet" : "No looks match"}
          text={words.length ? `Nothing matches “${query.trim()}”.` : filter === "Saved" && !saved.length ? "Tap the heart on a look to keep it here." : "Try a different filter."}>
          <Button title="Browse all looks" onPress={reset} style={{ alignSelf: "center", paddingHorizontal: 28 }} />
        </Empty>
      ) : <LookGrid key={`${filter}-${service}`} items={items} />}
      {items.length > 0 && <Body size={11} color={c.muted} style={{ textAlign: "center" }}>Reference photos for mood, not Yuwa&apos;s own work.</Body>}
    </Screen>
  );
}
