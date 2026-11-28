import type { ColorValue } from "react-native";
import Svg, { Path } from "react-native-svg";
import { c } from "@/theme";

const paths = {
  home: "M3 11.5 12 4l9 7.5M5.5 10v10h13V10",
  heart: "M12 20s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.2-8 11-8 11Z",
  plus: "M12 5v14M5 12h14",
  receipt: "M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21ZM9 8h6M9 12h6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7",
  back: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  arrow: "M5 12h14M13 6l6 6-6 6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  chat: "M4 5h16v11H9l-5 4Z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
  tag: "M3 12V4h8l10 10-8 8ZM7.5 8.5v.01",
  calendar: "M4 6h16v14H4ZM4 10h16M8 3v4M16 3v4",
  pin: "M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12ZM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  filter: "M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6",
  reschedule: "M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4",
  burst: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5M12 8v.01",
  bell: "M6 16V10a6 6 0 0 1 12 0v6l1.5 2h-15ZM10 21h4",
  doc: "M7 3h7l4 4v14H7ZM14 3v4h4M10 12h5M10 16h5",
  replay: "M5 12a7 7 0 1 0 2-5M5 4v4h4",
  trash: "M5 7h14M9 7V4h6v3M7 7l1 14h8l1-14",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16.5 16.5 21 21",
  close: "M6 6l12 12M18 6 6 18",
};
export type IconName = keyof typeof paths;

type Props = { name: IconName; color?: ColorValue; size?: number; filled?: boolean; stroke?: number };

export function Icon({ name, color = c.ink, size = 24, filled, stroke = 2 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d={paths[name]} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill={filled ? color : "none"} />
    </Svg>
  );
}

/** The four-point sparkle used as decoration in the intro. */
export function Sparkle({ size = 18, color = c.rose }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d="M12 1c.8 6 4.9 10.2 11 11-6.1.8-10.2 5-11 11-.8-6-4.9-10.2-11-11 6.1-.8 10.2-5 11-11Z" fill={color} />
    </Svg>
  );
}
