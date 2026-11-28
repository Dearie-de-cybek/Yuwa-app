import { Animated } from "react-native";
import { useStore } from "@/lib/store";
import { c, shadow } from "@/theme";
import { Icon } from "./icon";
import { usePop } from "./motion";
import { Press } from "./ui";

/** Saves a look. Swells when it fills. */
export function Heart({ id, title, size = 36, lifted }: { id: string; title: string; size?: number; lifted?: boolean }) {
  const { saved, toggleSaved } = useStore();
  const on = saved.includes(id);
  const scale = usePop(on);
  return (
    <Press onPress={() => toggleSaved(id)} sink={0.85} hitSlop={(48 - size) / 2} accessibilityLabel={`${on ? "Remove" : "Save"} ${title}`} accessibilityState={{ selected: on }}>
      <Animated.View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: on ? c.rose : "rgba(255,252,253,0.92)", alignItems: "center", justifyContent: "center", transform: [{ scale }] }, lifted && { boxShadow: shadow.soft }]}>
        <Icon name="heart" size={size / 2} color={on ? c.white : c.rose} filled={on} />
      </Animated.View>
    </Press>
  );
}
