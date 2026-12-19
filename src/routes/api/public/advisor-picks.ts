import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

const Pick = z.object({
  id: z.string(),
  itemId: z.string(),
  kind: z.string(),
  name: z.string(),
  setName: z.string().nullable(),
  image: z.string().nullable(),
  priceAtPick: z.number(),
  score: z.number(),
  recommendation: z.string(),
  riskLevel: z.string(),
  confidence: z.number(),
  thesis: z.string().nullable(),
});

export const Route = createFileRoute("/api/public/advisor-picks")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listAdvisorPicks",
        summary: "The latest daily Advisor picks, scored from real recorded prices.",
        public: true,
        output: z.object({ pickedOn: z.string().nullable(), picks: z.array(Pick) }),
        handler: async ({ supabase }) => {
          const { data: latest, error: latestError } = await supabase
            .from("ai_picks")
            .select("picked_on")
            .order("picked_on", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (latestError) throw latestError;
          if (!latest) return { pickedOn: null, picks: [] };
          const { data, error } = await supabase
            .from("ai_picks")
            .select("id,item_id,kind,name,set_name,image,price_at_pick,ai_score,recommendation,risk_level,confidence,thesis")
            .eq("picked_on", latest.picked_on)
            .order("ai_score", { ascending: false })
            .limit(60);
          if (error) throw error;
          return {
            pickedOn: latest.picked_on,
            picks: (data ?? []).map((r) => ({
              id: r.id,
              itemId: r.item_id,
              kind: r.kind,
              name: r.name,
              setName: r.set_name,
              image: r.image,
              priceAtPick: Number(r.price_at_pick),
              score: Number(r.ai_score),
              recommendation: r.recommendation,
              riskLevel: r.risk_level,
              confidence: Number(r.confidence),
              thesis: r.thesis,
            })),
          };
        },
      }),
    ),
  },
});
