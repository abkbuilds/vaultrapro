import { Link } from "expo-router";
import { FlatList, Pressable, RefreshControl, View } from "react-native";

import { CardThumb, LoadFailed, RowSkeleton } from "@/components/card-row";
import { ScreenTitle, useTabScrollPadding } from "@/components/screen";
import { Text } from "@/components/ui/Text";
import { listAdvisorPicks, type ListAdvisorPicksOutput } from "@/lib/api.gen";
import { money } from "@/lib/format";
import { useLoad } from "@/lib/use-load";

type Pick = ListAdvisorPicksOutput["picks"][number];

// The same everyday wording the website uses.
const ADVICE: Record<string, string> = {
  "Strong Buy": "Great time to buy",
  Buy: "Good time to buy",
  Hold: "Keep it",
  Sell: "Think about selling",
  "Strong Sell": "Good time to sell",
};
const RISK: Record<string, string> = {
  Safe: "Steady price",
  Caution: "Some ups and downs",
  "High Risk": "Price jumps a lot",
};

function PickRow({ pick }: { pick: Pick }) {
  const body = (
    <View className="flex-row gap-item px-margin py-item active:bg-secondary">
      <CardThumb image={pick.image} width={56} />
      <View className="flex-1 gap-inline">
        <Text className="text-[13px] font-semibold text-primary">{ADVICE[pick.recommendation] ?? "Other"}</Text>
        <Text className="text-[17px] font-semibold leading-[22px]">{pick.name}</Text>
        <Text className="text-[13px] font-medium text-muted-foreground">
          {[pick.setName, RISK[pick.riskLevel]].filter(Boolean).join(" · ")}
        </Text>
        {pick.thesis ? <Text className="pt-inline text-[15px] leading-[20px] text-muted-foreground">{pick.thesis}</Text> : null}
      </View>
      <View className="items-end gap-inline">
        <Text className="text-[17px] font-semibold" style={{ fontVariant: ["tabular-nums"] }}>
          {money(pick.priceAtPick)}
        </Text>
        <Text className="text-[13px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
          {Math.round(pick.score)} out of 100
        </Text>
      </View>
    </View>
  );
  if (pick.kind !== "card") return body;
  return (
    <Link href={{ pathname: "/card/[id]", params: { id: pick.itemId } }} asChild>
      <Pressable accessibilityLabel={`${pick.name}, ${ADVICE[pick.recommendation] ?? ""}`}>{body}</Pressable>
    </Link>
  );
}

export default function AdvisorScreen() {
  const padding = useTabScrollPadding();
  const { data, failed, loading, reload } = useLoad(() => listAdvisorPicks(), []);

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={padding}
      data={failed ? [] : (data?.picks ?? [])}
      keyExtractor={(p) => p.id}
      refreshControl={<RefreshControl refreshing={loading && data != null} onRefresh={reload} />}
      ListHeaderComponent={
        <View>
          <ScreenTitle>Advisor</ScreenTitle>
          <Text className="px-margin pb-item text-[15px] leading-[20px] text-muted-foreground">
            Daily picks scored from real recorded prices. Not financial advice.
          </Text>
          {loading && !data ? [0, 1, 2, 3].map((i) => <RowSkeleton key={i} />) : undefined}
          {failed ? <LoadFailed what="today's picks" onRetry={reload} /> : undefined}
        </View>
      }
      ListEmptyComponent={
        data && !failed ? (
          <Text className="px-margin pt-item text-[17px] leading-[22px] text-muted-foreground">
            Today's picks aren't ready yet. Pull down to check again.
          </Text>
        ) : undefined
      }
      renderItem={({ item }) => <PickRow pick={item} />}
    />
  );
}
