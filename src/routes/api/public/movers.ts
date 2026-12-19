import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { getMovers, type MoverRow } from "@/lib/prices/history.server";

const Mover = z.object({
  cardId: z.string(),
  name: z.string(),
  setName: z.string(),
  setCode: z.string().nullable(),
  number: z.string(),
  language: z.string(),
  image: z.string().nullable(),
  price: z.number(),
  fromPrice: z.number().nullable(),
  changePct: z.number(),
  source: z.string().nullable(),
});

export const Route = createFileRoute("/api/public/movers")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMovers",
        summary: "Biggest real price moves over a day, a week or a month.",
        public: true,
        input: z.object({ window: z.enum(["24h", "7d", "30d"]), language: z.enum(["EN", "JP"]) }),
        output: z.object({ gainers: z.array(Mover), losers: z.array(Mover) }),
        handler: async ({ input, supabase }) => {
          const { gainers, losers } = await getMovers({ window: input.window, language: input.language, limit: 10 });
          // Japanese cards are shown under their English names.
          const names = new Map<string, { english_name: string | null; english_set_name: string | null }>();
          const ids = [...gainers, ...losers].map((m) => m.cardId);
          if (input.language === "JP" && ids.length) {
            const { data } = await supabase.from("tcg_cards").select("id,english_name,english_set_name").in("id", ids);
            for (const r of data ?? []) names.set(r.id, r);
          }
          const map = (m: MoverRow) => ({
            cardId: m.cardId,
            name: names.get(m.cardId)?.english_name ?? m.name,
            setName: names.get(m.cardId)?.english_set_name ?? m.setName,
            setCode: m.setCode,
            number: m.number,
            language: m.language,
            image: m.image,
            price: Number(m.price.toFixed(2)),
            fromPrice: m.fromPrice != null && Number.isFinite(m.fromPrice) ? Number(m.fromPrice.toFixed(2)) : null,
            changePct: Number(m.change.toFixed(2)),
            source: m.source ?? null,
          });
          return { gainers: gainers.map(map), losers: losers.map(map) };
        },
      }),
    ),
  },
});
