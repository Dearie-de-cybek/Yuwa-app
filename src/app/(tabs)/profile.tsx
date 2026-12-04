// Profile lives on this phone: there are no accounts yet, and the screen says so.
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Alert, Linking, View, type ScrollViewInstance } from "react-native";
import { Field, Group, Row, Toggle, card } from "@/components/blocks";
import { Icon, type IconName } from "@/components/icon";
import { Enter } from "@/components/motion";
import { Screen, initials } from "@/components/screen";
import { Body, Button, Display, Press } from "@/components/ui";
import { useContent } from "@/lib/content";
import { useStore } from "@/lib/store";
import { isUpcoming } from "@/lib/visits";
import { c, shadow } from "@/theme";

const legal = (doc: "terms" | "privacy") => router.push({ pathname: "/legal/[doc]", params: { doc } });

function emailSupport(email: string) {
  void Linking.openURL("mailto:" + email).catch(() => Alert.alert("Email Yuwa Hair World", email));
}

function Stat({ icon, value, label, onPress }: { icon: IconName; value: number; label: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityLabel={`${value} ${label}`} style={{ flex: 1, alignItems: "center", paddingVertical: 14, gap: 2 }}>
      <Icon name={icon} size={20} color={c.rose} />
      <Display size={24} style={{ marginTop: 4 }}>{value}</Display>
      <Body size={12} color={c.muted}>{label}</Body>
    </Press>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 16, paddingVertical: 12 }}>
      <Body size={14} color={c.muted}>{label}</Body>
      <Body size={14} weight="semi" color={value ? c.ink : c.muted} selectable numberOfLines={1} style={{ flexShrink: 1 }}>{value || "Not added"}</Body>
    </View>
  );
}

export default function Profile() {
  const { contact, setContact, visits, saved, reminders, setReminders, clearAll } = useStore();
  const { site, work } = useContent();
  const supportEmail = site.email;
  const [form, setForm] = useState(contact);
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState("");
  const [clearing, setClearing] = useState(false);
  useEffect(() => { setForm(contact); }, [contact]);
  // The confirmation opens at the very bottom, so bring it into view.
  const scroll = useRef<ScrollViewInstance>(null);
  useEffect(() => { if (clearing) setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60); }, [clearing]);

  const upcoming = visits.filter(isUpcoming).length;
  const letters = initials(contact.name);

  function save() {
    const email = form.email.trim();
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return setNote("That email doesn't look right.");
    if (form.phone.trim() && form.phone.replace(/\D/g, "").length < 8) return setNote("That mobile number looks too short.");
    setContact({ name: form.name.trim(), email, phone: form.phone.trim() });
    setNote("");
    setEditing(false);
  }
  const cancel = () => { setForm(contact); setNote(""); setEditing(false); };

  return (
    <Screen gap={20} scrollRef={scroll}>
      <Enter style={{ alignItems: "center", gap: 4, paddingTop: 10 }}>
        <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: c.rose, alignItems: "center", justifyContent: "center", boxShadow: `0 0 0 5px ${c.porcelain}, 0 0 0 7px ${c.dusty}` }}>
          {letters ? <Display size={36} color={c.white}>{letters}</Display> : <Icon name="user" size={40} color={c.white} />}
        </View>
        <Display size={28} accessibilityRole="header" style={{ marginTop: 14, textAlign: "center" }}>{contact.name || "Your profile"}</Display>
        <Body size={13} color={c.muted}>Saved on this phone · no account needed</Body>
      </Enter>

      <Enter index={1} style={[card, { flexDirection: "row" }]}>
        <Stat icon="calendar" value={upcoming} label="Upcoming" onPress={() => router.navigate("/visits")} />
        <View style={{ width: 1, backgroundColor: c.line, marginVertical: 14 }} />
        <Stat icon="heart" value={saved.length} label="Saved looks" onPress={() => router.navigate({ pathname: "/lookbook", params: { filter: "Saved" } })} />
        <View style={{ width: 1, backgroundColor: c.line, marginVertical: 14 }} />
        <Stat icon="receipt" value={visits.length - upcoming} label="Past visits" onPress={() => router.navigate("/visits")} />
      </Enter>

      <Enter index={2}>
        {editing ? (
          <Enter key="form" y={8} style={[card, { padding: 18, gap: 14 }]}>
            <Field label="Full name" value={form.name} onChangeText={(name) => { setForm({ ...form, name }); setNote(""); }} autoComplete="name" autoFocus />
            <Field label="Email" value={form.email} onChangeText={(email) => { setForm({ ...form, email }); setNote(""); }} autoComplete="email" keyboardType="email-address" autoCapitalize="none" />
            <Field label="Mobile" value={form.phone} onChangeText={(phone) => { setForm({ ...form, phone }); setNote(""); }} autoComplete="tel" keyboardType="phone-pad" />
            {!!note && <Body size={13} weight="semi" color={c.rose} accessibilityRole="alert">{note}</Body>}
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Button tone="blush" title="Cancel" onPress={cancel} style={{ flex: 1 }} />
              <Button title="Save details" onPress={save} style={{ flex: 1 }} />
            </View>
          </Enter>
        ) : (
          <Enter key="view" y={8}>
            <Group title="Your details" action="Edit" onAction={() => setEditing(true)} hint="We fill these in for you when you book." padded>
              <Detail label="Name" value={contact.name} />
              <Detail label="Email" value={contact.email} />
              <Detail label="Mobile" value={contact.phone} />
            </Group>
          </Enter>
        )}
      </Enter>

      <Group title="Settings">
        <Row icon="bell" title="Appointment reminders" hint="The day before, on this phone" trailing={<Toggle label="Appointment reminders" value={reminders} onChange={setReminders} />} />
      </Group>

      <Group title="Help">
        <Row icon="info" title="How booking and fees work" onPress={() => router.push("/guide")} />
        <Row icon="replay" title="Replay the intro" onPress={() => router.push("/welcome")} />
        <Row icon="doc" title="Terms & Conditions" onPress={() => legal("terms")} />
        <Row icon="doc" title="Privacy Policy" onPress={() => legal("privacy")} />
        {supportEmail && <Row icon="info" title="Email support" hint={supportEmail} onPress={() => emailSupport(supportEmail)} />}
        <Row icon="pin" title="Studio" hint={site.address ? `${site.address.street}, ${site.address.suburb}` : site.addressNote} />
      </Group>

      {clearing ? (
        <Enter key="confirm" y={8} style={[card, { padding: 18, gap: 10, boxShadow: shadow.float }]}>
          <Body size={15} weight="bold">Clear your details, saved looks and bookings from this phone?</Body>
          <Body size={13} color={c.muted}>
            {upcoming ? `This does not cancel your ${upcoming} upcoming booking${upcoming > 1 ? "s" : ""}, and you will no longer be able to change ${upcoming > 1 ? "them" : "it"} here.` : "This cannot be undone."}
          </Body>
          <Button tone="ink" title="Yes, clear this phone" onPress={() => { clearAll(); setClearing(false); setEditing(false); }} />
          <Button tone="blush" title="Keep my data" onPress={() => setClearing(false)} />
        </Enter>
      ) : (
        <Group title="This phone">
          <Row icon="trash" title="Clear data from this phone" color={c.rose} onPress={() => setClearing(true)} />
        </Group>
      )}
    </Screen>
  );
}
