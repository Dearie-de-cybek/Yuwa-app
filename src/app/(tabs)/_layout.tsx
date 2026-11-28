import { Redirect } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { useEffect } from "react";
import { TabBar } from "@/components/tab-bar";
import { useStore } from "@/lib/store";
import { useVisitSync } from "@/lib/use-visit-sync";
import { isUpcoming } from "@/lib/visits";
import { c } from "@/theme";

const tabs: [name: string, title: string][] = [["index", "Home"], ["lookbook", "Looks"], ["book", "Book"], ["visits", "Visits"], ["profile", "Profile"]];

export default function TabsLayout() {
  const { visits, ready, onboarded, reminders } = useStore();
  const { apply } = useVisitSync();
  const upcoming = visits.filter(isUpcoming);

  // Turning reminders on or off in the profile applies to bookings already made.
  useEffect(() => { if (ready) upcoming.forEach((v) => apply(v, v)); }, [reminders]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return null; // the splash covers this
  if (!onboarded) return <Redirect href="/welcome" />;

  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, animation: "fade", sceneStyle: { backgroundColor: c.porcelain } }}>
      {tabs.map(([name, title]) => (
        <Tabs.Screen key={name} name={name} options={{ title, ...(name === "visits" && { tabBarBadge: upcoming.length || undefined }) }} />
      ))}
    </Tabs>
  );
}
