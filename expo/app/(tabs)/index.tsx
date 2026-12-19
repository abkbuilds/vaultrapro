import { useState } from "react";
import { RefreshControl, SectionList, View } from "react-native";

import { CardRow, LoadFailed, RowSkeleton } from "@/components/card-row";
import { SegmentedControl } from "@/components/native";
import { ScreenTitle, SectionTitle, useTabScrollPadding } from "@/components/screen";
import { Text } from "@/components/ui/Text";
import { listMovers, type ListMoversOutput } from "@/lib/api.gen";
import { useLoad } from "@/lib/use-load";

type Window = "24h" | "7d" | "30d";
type Language = "EN" | "JP";
type Mover = ListMoversOutput["gainers"][number];

const WINDOWS: { label: string; value: Window }[] = [
  { label: "Today", value: "24h" },
  { label: "This week", value: "7d" },
  { label: "This month", value: "30d" },
];
const LANGUAGES: { label: string; value: Language }[] = [
  { label: "English cards", value: "EN" },
  { label: "Japanese cards", value: "JP" },
];

export default function MarketScreen() {
  const [window, setWindow] = useState<Window>("7d");
  const [language, setLanguage] = useState<Language>("EN");
  const padding = useTabScrollPadding();
  const { data, failed, loading, reload } = useLoad(() => listMovers({ window, language }), [window, language]);

  const period = WINDOWS.find((w) => w.value === window)?.label.toLowerCase() ?? "";
  const sections =
    data && !failed
      ? [
          { title: "Rising", data: data.gainers },
          { title: "Falling", data: data.losers },
        ]
      : [];
  const empty = data && !failed && !data.gainers.length && !data.losers.length;

  return (
    <SectionList<Mover, { title: string; data: Mover[] }>
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={padding}
      sections={empty ? [] : sections}
      keyExtractor={(m) => m.cardId}
      stickySectionHeadersEnabled={false}
      refreshControl={<RefreshControl refreshing={loading && data != null} onRefresh={reload} />}
      ListHeaderComponent={
        <View>
          <ScreenTitle>Market</ScreenTitle>
          <View className="gap-stack px-margin">
            <SegmentedControl options={WINDOWS} value={window} onChange={setWindow} />
            <SegmentedControl options={LANGUAGES} value={language} onChange={setLanguage} />
          </View>
          {loading && !data ? (
            <View className="pt-group">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <RowSkeleton key={i} />
              ))}
            </View>
          ) : undefined}
          {failed ? <LoadFailed what="the market" onRetry={reload} /> : undefined}
          {empty ? (
            <Text className="px-margin pt-group text-[17px] text-muted-foreground">
              No recorded price moves {period === "today" ? "today" : period} yet.
            </Text>
          ) : undefined}
        </View>
      }
      renderSectionHeader={({ section }) => (section.data.length ? <SectionTitle>{section.title}</SectionTitle> : null)}
      renderItem={({ item }) => (
        <CardRow
          card={{
            id: item.cardId,
            name: item.name,
            image: item.image,
            setCode: item.setCode,
            setName: item.setName,
            number: item.number,
            language: item.language,
            price: item.price,
            change: item.changePct,
          }}
        />
      )}
    />
  );
}
