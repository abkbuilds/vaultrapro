import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { CARD_COLUMNS, Card, toCard, type CardRow } from "@/lib/api-schemas/card";
import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { dropOutliers } from "@/lib/prices/outliers";

export const Route = createFileRoute("/api/public/cards/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getCard",
        summary: "One card with its recorded price history. Only stored real readings; nothing is estimated.",
        public: true,
        input: z.object({ id: z.string().max(200) }),
        output: z.object({
          card: Card,
          artist: z.string().nullable(),
          hp: z.number().nullable(),
          // Recorded readings from one marketplace, oldest first. Empty means no data.
          historySource: z.string().nullable(),
          history: z.array(z.object({ date: z.string(), price: z.number() })),
        }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("tcg_cards")
            .select(`${CARD_COLUMNS},artist,hp`)
            .eq("id", input.id)
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Card not found");
          const row = data as unknown as CardRow & { artist: string | null; hp: number | null };

          const since = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10);
          const { data: points, error: pointsError } = await supabase
            .from("card_price_points")
            .select("source,price,captured_on")
            .eq("card_id", input.id)
            .gte("captured_on", since)
            .order("captured_on", { ascending: true })
            .limit(3000);
          if (pointsError) throw pointsError;

          const bySource = new Map<string, Map<string, number>>();
          for (const p of (points ?? []) as { source: string; price: number; captured_on: string }[]) {
            const value = Number(p.price);
            if (!Number.isFinite(value) || value <= 0) continue;
            const days = bySource.get(p.source) ?? new Map<string, number>();
            days.set(p.captured_on.slice(0, 10), value);
            bySource.set(p.source, days);
          }
          // The marketplace with the most recorded days draws the line.
          let best: [string, Map<string, number>] | null = null;
          for (const entry of bySource) if (!best || entry[1].size > best[1].size) best = entry;
          const clean = best
            ? dropOutliers([...best[1]].map(([date, value]) => ({ date, value })))
            : [];

          return {
            card: toCard(row),
            artist: row.artist,
            hp: row.hp,
            historySource: clean.length && best ? best[0] : null,
            history: clean.map((p) => ({ date: p.date.slice(0, 10), price: Number(p.value.toFixed(2)) })),
          };
        },
      }),
    ),
  },
});
