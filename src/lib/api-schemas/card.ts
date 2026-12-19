import { z } from "zod/v4";

/** One card as the phone lists it. Prices are real readings; null means no data. */
export const Card = z.object({
  id: z.string(),
  name: z.string(),
  nativeName: z.string().nullable(),
  language: z.string(),
  setName: z.string(),
  setCode: z.string().nullable(),
  number: z.string(),
  rarity: z.string().nullable(),
  image: z.string().nullable(),
  price: z.number().nullable(),
  change7d: z.number().nullable(),
  printing: z.string(),
});

export const CARD_COLUMNS =
  "id,language,name,english_name,native_name,set_name,english_set_name,set_code,number,rarity,image_small,image_large,market_price,price_change_7d,variant" as const;

export interface CardRow {
  id: string;
  language: string;
  name: string;
  english_name: string | null;
  native_name: string | null;
  set_name: string;
  english_set_name: string | null;
  set_code: string | null;
  number: string;
  rarity: string | null;
  image_small: string | null;
  image_large: string | null;
  market_price: number | null;
  price_change_7d: number | null;
  variant: string | null;
}

const money = (v: number | null) => (v != null && Number(v) > 0 ? Number(Number(v).toFixed(2)) : null);

export function toCard(row: CardRow): z.input<typeof Card> {
  return {
    id: row.id,
    name: row.english_name ?? row.name,
    nativeName: row.native_name ?? (row.english_name ? row.name : null),
    language: row.language,
    setName: row.english_set_name ?? row.set_name,
    setCode: row.set_code,
    number: row.number,
    rarity: row.rarity,
    image: row.image_large ?? row.image_small,
    price: money(row.market_price),
    change7d: row.price_change_7d != null ? Number(Number(row.price_change_7d).toFixed(2)) : null,
    printing: row.variant === "reverse_holofoil" || row.variant === "holofoil" ? row.variant : "normal",
  };
}
