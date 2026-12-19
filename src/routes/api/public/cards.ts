import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { CARD_COLUMNS, Card, toCard, type CardRow } from "@/lib/api-schemas/card";
import { apiGet, apiHandlers } from "@/lib/api-route";

const PAGE = 30;

export const Route = createFileRoute("/api/public/cards")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "searchCards",
        summary: "Search the card catalogue by name, set code or number, or look cards up by id.",
        public: true,
        input: z.object({
          query: z.string().max(120).optional(),
          language: z.enum(["all", "EN", "JP"]).optional(),
          ids: z.array(z.string().max(200)).max(200).optional(),
          page: z.number().int().min(0).max(2000).optional(),
        }),
        output: z.object({ cards: z.array(Card), hasMore: z.boolean() }),
        handler: async ({ input, supabase }) => {
          if (input.ids) {
            if (!input.ids.length) return { cards: [], hasMore: false };
            const { data, error } = await supabase.from("tcg_cards").select(CARD_COLUMNS).in("id", input.ids);
            if (error) throw error;
            return { cards: ((data ?? []) as unknown as CardRow[]).map(toCard), hasMore: false };
          }
          const page = input.page ?? 0;
          let q = supabase
            .from("tcg_cards")
            .select(CARD_COLUMNS)
            .order("release_date", { ascending: false, nullsFirst: false })
            .order("number", { ascending: true })
            .order("id", { ascending: true })
            .range(page * PAGE, page * PAGE + PAGE);
          // Every word must appear, so "umbreon sv4a 205" lands on the right printing.
          const words = (input.query ?? "").trim().toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6);
          for (const word of words) q = q.ilike("search_text", `%${word.replace(/[%_,]/g, "")}%`);
          if (input.language && input.language !== "all") q = q.eq("language", input.language);
          const { data, error } = await q;
          if (error) throw error;
          const rows = (data ?? []) as unknown as CardRow[];
          return { cards: rows.slice(0, PAGE).map(toCard), hasMore: rows.length > PAGE };
        },
      }),
    ),
  },
});
