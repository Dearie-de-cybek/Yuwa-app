// Same pink system as the website (app/globals.css), converted from OKLCH to hex.
export const c = {
  porcelain: "#fff7f9",
  white: "#fffcfd",
  blush: "#ffdce9",
  dusty: "#fbb7d0",
  pink: "#fc90bc",
  rose: "#cd1061",
  berry: "#6f0d3d",
  butter: "#ffe283",
  honey: "#ffd65a",
  ink: "#30101e",
  muted: "#6d4e59",
  faint: "#c9aab6", // unavailable days and times
  line: "#f6dbe5", // hairline dividers
  edge: "#f3cfdc", // time slot borders
  navIdle: "#e9c7d4", // inactive tab icons on ink
} as const;

// One upright family. Android ignores fontWeight on custom fonts, so each weight is its own family.
export const font = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semi: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
  heavy: "PlusJakartaSans_800ExtraBold",
  poster: "LeagueGothic_400Regular", // the "Yuwa" wordmark only
} as const;

export const radius = { card: 24, pill: 999 } as const;

export const shadow = {
  card: "0 1px 2px rgba(48,16,30,0.04), 0 8px 24px rgba(205,16,97,0.06)",
  soft: "0 2px 10px rgba(48,16,30,0.08)",
  float: "0 10px 30px rgba(48,16,30,0.16)",
  nav: "0 12px 30px rgba(48,16,30,0.28)",
  rose: "0 6px 14px rgba(205,16,97,0.28)",
} as const;

/** Space a tab screen leaves under its content so the floating tab bar never covers it. */
export const NAV_HEIGHT = 64;
