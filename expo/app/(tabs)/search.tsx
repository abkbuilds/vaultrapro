import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, View } from "react-native";

import { CardRow, LoadFailed, RowSkeleton } from "@/components/card-row";
import { ScreenTitle, useTabScrollPadding } from "@/components/screen";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { searchCards, type SearchCardsOutput } from "@/lib/api.gen";

type Card = SearchCardsOutput["cards"][number];

export default function SearchScreen() {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [cards, setCards] = useState<Card[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const page = useRef(0);
  const run = useRef(0);
  const padding = useTabScrollPadding();

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const load = (first: boolean) => {
    const id = first ? ++run.current : run.current;
    const next = first ? 0 : page.current + 1;
    if (first) {
      setCards(null);
      setFailed(false);
    } else setLoadingMore(true);
    searchCards({ query, page: next })
      .then((out) => {
        if (id !== run.current) return;
        page.current = next;
        setCards((prev) => (first || !prev ? out.cards : [...prev, ...out.cards.filter((c) => !prev.some((p) => p.id === c.id))]));
        setHasMore(out.hasMore);
      })
      .catch(() => {
        if (id === run.current && first) setFailed(true);
      })
      .finally(() => {
        if (id === run.current) setLoadingMore(false);
      });
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => load(true), [query]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={padding}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        data={cards ?? []}
        keyExtractor={(c) => c.id}
        onEndReachedThreshold={0.6}
        onEndReached={() => {
          if (hasMore && !loadingMore && cards) load(false);
        }}
        ListHeaderComponent={
          <View>
            <ScreenTitle>Search</ScreenTitle>
            <View className="px-margin pb-item">
              <Input
                value={text}
                onChangeText={setText}
                placeholder="Card name, set code or number"
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
                clearButtonMode="while-editing"
                accessibilityLabel="Search cards"
              />
            </View>
            {!query && cards ? (
              <Text className="px-margin pb-stack text-[13px] font-medium text-muted-foreground">Newest cards</Text>
            ) : undefined}
            {!cards && !failed ? [0, 1, 2, 3, 4, 5, 6].map((i) => <RowSkeleton key={i} />) : undefined}
            {failed ? <LoadFailed what="cards" onRetry={() => load(true)} /> : undefined}
          </View>
        }
        ListEmptyComponent={
          cards && !failed ? (
            <Text className="px-margin pt-item text-[17px] text-muted-foreground">
              No cards match “{query}”. Try the set code and number, like “sv4a 205”.
            </Text>
          ) : undefined
        }
        ListFooterComponent={loadingMore ? <ActivityIndicator className="py-inset" /> : undefined}
        renderItem={({ item }) => (
          <CardRow
            card={{
              id: item.id,
              name: item.name,
              image: item.image,
              setCode: item.setCode,
              setName: item.setName,
              number: item.number,
              language: item.language,
              price: item.price,
              change: item.change7d,
            }}
          />
        )}
      />
    </KeyboardAvoidingView>
  );
}
