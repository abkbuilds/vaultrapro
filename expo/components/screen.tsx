import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Text } from "@/components/ui/Text";
import { space } from "@/lib/theme";

/** Padding for a tab screen's scroll content: iOS tab bars inset it themselves. */
export function useTabScrollPadding() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return {
    paddingTop: Platform.OS === "ios" ? 0 : insets.top,
    paddingBottom: clearance + space.group,
  };
}

export function ScreenTitle({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="px-margin pb-item pt-inset text-[34px] font-bold leading-[41px] tracking-tight">
      {children}
    </Text>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="bg-background px-margin pb-stack pt-group text-[22px] font-bold leading-[28px]">
      {children}
    </Text>
  );
}
