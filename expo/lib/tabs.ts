import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export type AppTab = {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
};

// One list for the phone bars and the web bar, so they cannot drift apart.
export const tabs: AppTab[] = [
  { name: "index", title: "Market", sf: { default: "chart.line.uptrend.xyaxis", selected: "chart.line.uptrend.xyaxis" }, md: "trending_up", web: "trending_up" },
  { name: "search", title: "Search", sf: { default: "magnifyingglass", selected: "magnifyingglass" }, md: "search", web: "search" },
  { name: "collection", title: "Collection", sf: { default: "rectangle.stack", selected: "rectangle.stack.fill" }, md: "style", web: "style" },
  { name: "advisor", title: "Advisor", sf: { default: "sparkles", selected: "sparkles" }, md: "auto_awesome", web: "auto_awesome" },
];

export const accent = { light: "#4338ca", dark: "#8b8cf8" } as const;
export const accentTint = { light: "#e0e0fb", dark: "#2a2a55" } as const;
