import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LoadFailed } from "@/components/card-row";
import { TrendChart } from "@/components/charts";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { getCard } from "@/lib/api.gen";
import { useCollection } from "@/lib/collection";
import { money, percent, slabLine, sourceName } from "@/lib/format";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { space, useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";
import { useTones } from "@/lib/use-tones";

const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default function CardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const tones = useTones();
  const toast = useToast();
  const { add, removeOne, quantityOf } = useCollection();
  const { data, failed, reload } = useLoad(() => getCard({ id }), [id]);

  if (failed) {
    return (
      <View className="flex-1 justify-center bg-background">
        <LoadFailed what="this card" onRetry={reload} />
      </View>
    );
  }

  const card = data?.card;
  const owned = card ? quantityOf(card.id) : 0;
  const history = data?.history ?? [];
  const first = history[0];
  const last = history[history.length - 1];

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingBottom: insets.bottom + space.group }]}
    >
      <View className="items-center pb-group pt-item">
        <Image
          source={card?.image ? { uri: card.image } : undefined}
          contentFit="contain"
          transition={200}
          style={{ width: 240, height: 336, borderRadius: 12, backgroundColor: card?.image ? "transparent" : c.muted }}
          accessibilityLabel={card ? `${card.name} card` : undefined}
        />
      </View>

      {card ? (
        <View>
          <Text accessibilityRole="header" className="text-[28px] font-bold leading-[34px] tracking-tight">
            {card.name}
          </Text>
          <Text className="pt-inline text-[13px] font-medium tracking-wide text-muted-foreground">
            {[slabLine(card), card.rarity, card.printing === "reverse_holofoil" ? "Reverse holo" : card.printing === "holofoil" ? "Holo" : null]
              .filter(Boolean)
              .join(" · ")}
          </Text>
          <Text className="pt-inline text-[15px] text-muted-foreground">
            {[card.setName, card.nativeName].filter(Boolean).join(" · ")}
          </Text>

          <View className="flex-row items-baseline gap-item pt-group">
            <Text
              className={card.price ? "text-[44px] font-bold leading-[52px] tracking-tight" : "text-[28px] font-bold leading-[34px] text-muted-foreground"}
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {money(card.price)}
            </Text>
            {card.change7d != null && card.change7d !== 0 ? (
              <Text className="text-[17px] font-semibold" style={{ color: card.change7d > 0 ? tones.up : tones.down, fontVariant: ["tabular-nums"] }}>
                {percent(card.change7d)} this week
              </Text>
            ) : null}
          </View>
          <Text className="text-[13px] text-muted-foreground">
            {card.price ? "From real recorded sales and marketplace prices" : "No real price has been recorded for this card yet"}
          </Text>

          <View className="flex-row items-center gap-item pt-group">
            <Button
              className="min-h-[52px] flex-1"
              onPress={() => {
                add({
                  cardId: card.id,
                  name: card.name,
                  image: card.image,
                  setCode: card.setCode,
                  setName: card.setName,
                  number: card.number,
                  language: card.language,
                });
                success();
                toast.show({ message: `Added ${card.name}`, action: { label: "Undo", onPress: () => removeOne(card.id) } });
              }}
            >
              {owned ? "Add another" : "Add to collection"}
            </Button>
            {owned ? <Text className="text-[15px] text-muted-foreground">{owned} in your collection</Text> : null}
          </View>

          <Text accessibilityRole="header" className="pb-item pt-pause text-[22px] font-bold leading-[28px]">
            Price history
          </Text>
          {history.length >= 2 && first && last ? (
            <TrendChart
              data={history.map((p) => ({ x: day(p.date), y: p.price }))}
              color={c.primary}
              unit="USD"
              unitSpoken="US dollars"
              label="Latest recorded"
              period={`${day(first.date)} – ${day(last.date)}`}
              format={(y) => `$${y.toFixed(2)}`}
              formatTick={(y) => `$${Math.round(y)}`}
              summary={`${history.length} prices recorded on ${sourceName(data?.historySource)}.`}
              accessibilityLabel={`Recorded prices for ${card.name}`}
              area
            />
          ) : (
            <Text className="text-[17px] leading-[22px] text-muted-foreground">
              Not enough recorded prices to draw a chart yet.
            </Text>
          )}

          {data?.artist || data?.hp ? (
            <Text className="pt-group text-[15px] text-muted-foreground">
              {[data.artist ? `Illustrated by ${data.artist}` : null, data.hp ? `${data.hp} HP` : null].filter(Boolean).join(" · ")}
            </Text>
          ) : null}
        </View>
      ) : (
        <View className="gap-item">
          <View className="h-[30px] w-3/4 rounded-[6px] bg-muted" />
          <View className="h-[14px] w-1/2 rounded-[4px] bg-muted" />
          <View className="mt-group h-[44px] w-2/5 rounded-[6px] bg-muted" />
        </View>
      )}
    </ScrollView>
  );
}
