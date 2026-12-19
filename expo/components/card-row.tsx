import { Image } from "expo-image";
import { View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { ZoomLink } from "@/components/ui/ZoomLink";
import { money, percent, slabLine } from "@/lib/format";
import { useThemeColors } from "@/lib/theme";
import { useTones } from "@/lib/use-tones";

export type RowCard = {
  id: string;
  name: string;
  image: string | null;
  setCode: string | null;
  setName?: string | null;
  number: string;
  language: string;
  price: number | null;
  change?: number | null;
  /** Shown before the name line's end, such as "×2". */
  badge?: string;
  /** The price is still loading: draw no figure rather than "No data". */
  pending?: boolean;
};

export function CardThumb({ image, width = 46 }: { image: string | null; width?: number }) {
  const c = useThemeColors();
  return (
    <Image
      source={image ? { uri: image } : undefined}
      contentFit="cover"
      transition={200}
      style={{ width, height: width * 1.4, borderRadius: 5, backgroundColor: c.muted }}
      accessibilityElementsHidden
    />
  );
}

export function CardRow({ card }: { card: RowCard }) {
  const tones = useTones();
  const change = card.change;
  return (
    <ZoomLink
      href={{ pathname: "/card/[id]", params: { id: card.id } }}
      accessibilityLabel={`${card.name}, ${money(card.price)}`}
    >
      <View className="min-h-[76px] flex-row items-center gap-item px-margin py-stack active:bg-secondary">
        <CardThumb image={card.image} />
        <View className="flex-1 gap-inline">
          <Text className="text-[17px] font-semibold leading-[22px]" numberOfLines={2}>
            {card.name}
          </Text>
          <Text className="text-[13px] font-medium tracking-wide text-muted-foreground">
            {slabLine(card)}
            {card.badge ? `   ${card.badge}` : ""}
          </Text>
        </View>
        <View className="items-end gap-inline">
          {card.pending ? (
            <View className="h-[16px] w-[56px] rounded-[4px] bg-muted" />
          ) : (
            <Text
              className={card.price ? "text-[17px] font-semibold" : "text-[15px] text-muted-foreground"}
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {money(card.price)}
            </Text>
          )}
          {change != null && change !== 0 ? (
            <Text className="text-[13px] font-semibold" style={{ color: change > 0 ? tones.up : tones.down, fontVariant: ["tabular-nums"] }}>
              {percent(change)}
            </Text>
          ) : null}
        </View>
      </View>
    </ZoomLink>
  );
}

export function RowSkeleton() {
  return (
    <View className="min-h-[76px] flex-row items-center gap-item px-margin py-stack">
      <View className="h-[64px] w-[46px] rounded-[5px] bg-muted" />
      <View className="flex-1 gap-stack">
        <View className="h-[16px] w-3/5 rounded-[4px] bg-muted" />
        <View className="h-[12px] w-2/5 rounded-[4px] bg-muted" />
      </View>
      <View className="h-[16px] w-[64px] rounded-[4px] bg-muted" />
    </View>
  );
}

export function LoadFailed({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <View className="items-center gap-item px-margin py-pause">
      <Text className="text-center text-[17px]">Couldn't load {what}.</Text>
      <Text className="text-center text-[15px] text-muted-foreground">Check your connection and try again.</Text>
      <RetryButton onPress={onRetry} />
    </View>
  );
}

function RetryButton({ onPress }: { onPress: () => void }) {
  return (
    <Button variant="tinted" onPress={onPress}>
      Try again
    </Button>
  );
}
