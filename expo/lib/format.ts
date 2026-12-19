/** "$1,234.50", or "No data" when there is no real reading. */
export function money(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value) || value <= 0) return "No data";
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function percent(value: number): string {
  return `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value).toFixed(1)}%`;
}

/** The slab line under every card name: "SV4A · 205 · JP". */
export function slabLine(card: { setCode?: string | null; setName?: string | null; number: string; language: string }): string {
  return [(card.setCode || card.setName || "").toUpperCase(), card.number, card.language].filter(Boolean).join(" · ");
}

const SOURCE: Record<string, string> = { tcgplayer: "TCGplayer", cardmarket: "Cardmarket", ebay: "eBay" };
export const sourceName = (source: string | null | undefined) => (source ? (SOURCE[source] ?? "another marketplace") : "");
