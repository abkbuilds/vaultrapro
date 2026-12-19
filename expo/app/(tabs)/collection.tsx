import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo } from "react";
import { FlatList, Pressable, View } from "react-native";
import { SymbolView } from "expo-symbols";

import { CardRow } from "@/components/card-row";
import { ScreenTitle, useTabScrollPadding } from "@/components/screen";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { searchCards } from "@/lib/api.gen";
import { useCollection } from "@/lib/collection";
import { collectionValue } from "@/lib/collection-math";
import { money } from "@/lib/format";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

export default function CollectionScreen() {
  const { entries, ready, removeOne, restore } = useCollection();
  const router = useRouter();
  const toast = useToast();
  const c = useThemeColors();
  const padding = useTabScrollPadding();

  const ids = useMemo(() => entries.map((e) => e.cardId).sort().join(","), [entries]);
  const { data, failed, reload } = useLoad(
    () => (ids ? searchCards({ ids: ids.split(",") }) : Promise.resolve({ cards: [], hasMore: false })),
    [ids],
  );
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const prices = useMemo(() => {
    const map: Record<string, number | null> = {};
    for (const card of data?.cards ?? []) map[card.id] = card.price;
    return map;
  }, [data]);
  const changes = useMemo(() => {
    const map: Record<string, number | null> = {};
    for (const card of data?.cards ?? []) map[card.id] = card.change7d;
    return map;
  }, [data]);
  const total = collectionValue(entries, prices);

  if (ready && !entries.length) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: padding.paddingTop }}>
        <ScreenTitle>Collection</ScreenTitle>
        <View className="gap-item px-margin pt-item">
          <Text className="text-[17px] leading-[22px] text-muted-foreground">
            Cards you add show up here with what they're worth today.
          </Text>
          <Button className="self-start" onPress={() => router.navigate("/search")}>
            Find a card
          </Button>
        </View>
      </View>
    );
  }

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={padding}
      data={entries}
      keyExtractor={(e) => e.cardId}
      ListHeaderComponent={
        <View className="pb-item">
          <ScreenTitle>Collection</ScreenTitle>
          <View className="px-margin">
            <Text className="text-[13px] font-medium text-muted-foreground">Worth today</Text>
            <Text
              className="text-[44px] font-bold leading-[52px] tracking-tight"
              style={{ fontVariant: ["tabular-nums"] }}
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              {data ? (total.value > 0 ? money(total.value) : "No data") : failed ? "—" : " "}
            </Text>
            <Text className="text-[15px] text-muted-foreground">
              {total.cards} {total.cards === 1 ? "card" : "cards"}
              {data && total.unpriced > 0 ? `, ${total.unpriced} with no price data` : ""}
            </Text>
            {failed ? (
              <Button variant="tinted" className="mt-item self-start" onPress={reload}>
                Couldn't load prices. Try again
              </Button>
            ) : undefined}
          </View>
        </View>
      }
      renderItem={({ item }) => (
        <View className="flex-row items-center">
          <View className="flex-1">
            <CardRow
              card={{
                id: item.cardId,
                name: item.name,
                image: item.image,
                setCode: item.setCode,
                setName: item.setName,
                number: item.number,
                language: item.language,
                price: prices[item.cardId] != null ? (prices[item.cardId] as number) * item.quantity : null,
                pending: !data && !failed,
                change: changes[item.cardId] ?? null,
                ...(item.quantity > 1 ? { badge: `×${item.quantity}` } : {}),
              }}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove one ${item.name}`}
            className="min-h-[44px] min-w-[44px] items-center justify-center pr-stack active:opacity-60"
            onPress={() => {
              const before = entries;
              removeOne(item.cardId);
              toast.show({ message: `Removed ${item.name}`, action: { label: "Undo", onPress: () => restore(before) } });
            }}
          >
            <SymbolView {...symbolProps("minus.circle")} size={22} tintColor={c.mutedForeground} />
          </Pressable>
        </View>
      )}
    />
  );
}
