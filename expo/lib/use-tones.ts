import { useAppColorScheme } from "./theme";

/** Figures that went up or down; the only places green and red appear. */
export function useTones() {
  const dark = useAppColorScheme() === "dark";
  return { up: dark ? "#3ddc84" : "#0a7d3c", down: dark ? "#ff6b61" : "#c0261e" };
}

