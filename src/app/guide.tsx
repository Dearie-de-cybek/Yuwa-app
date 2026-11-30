import { router } from "expo-router";
import { View } from "react-native";
import { Group, Numbered, Row, Section, card } from "@/components/blocks";
import { Enter } from "@/components/motion";
import { Screen, goBack } from "@/components/screen";
import { Body, Button, Photo } from "@/components/ui";
import { feeSummary, policy } from "@/content/policy";
import { chapters } from "@/content/story";
import { c, radius } from "@/theme";

export default function Guide() {
  const { settings, book, home } = useContent();
  const lines = settings.allowFullPayment ? [...book.feeSummary, book.fullPayNote] : book.feeSummary;
  return (
    <Screen title="How it works" subtitle="Booking, fees and your visit" back={goBack} standalone
      footer={<Button title="Start booking" arrow onPress={() => router.navigate("/book")} />} footerSpace={72}>
      <Section title="Booking" />
      <Enter style={[card, { padding: 18 }]}>
        <Numbered items={[
          ["Choose a style", "Open the Book tab and pick a service. Prices and durations are listed."],
          ["Pick a time", "Only open times are shown, in Adelaide time."],
          ["Confirm", `Add your details and pay the $${settings.bookingFee} booking fee. The free consultation has no fee.`],
          ["Prepare", "Tick off the prep list in My visits."],
        ]} />
      </Enter>
      <Section title="Fee and cancelling" />
      <Enter index={1} style={{ backgroundColor: c.butter, borderRadius: radius.card, padding: 18, gap: 8 }}>
        {feeSummary.map((s) => <Body key={s} size={14} leading={1.45}>• {s}</Body>)}
      </Enter>
      <Section title="A day in the chair" />
      <Enter index={2}>
        <Group>
          {chapters.map((ch) => (
            <Row key={ch.when} title={`${ch.title} ${ch.accent}`} hint={`${ch.when}. ${ch.body}`}
              leading={<View><Photo src={ch.image.src} alt="" width={200} style={{ width: 56, height: 72, borderRadius: 14 }} /></View>} />
          ))}
        </Group>
      </Enter>
    </Screen>
  );
}
