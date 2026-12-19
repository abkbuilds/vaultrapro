export type Holding = { cardId: string; quantity: number };

/** Total worth of the cards that have a real price; cards without one are counted, never valued. */
export function collectionValue(holdings: Holding[], prices: Record<string, number | null | undefined>) {
  let value = 0;
  let cards = 0;
  let unpriced = 0;
  for (const h of holdings) {
    cards += h.quantity;
    const price = prices[h.cardId];
    if (price != null && price > 0) value += price * h.quantity;
    else unpriced += h.quantity;
  }
  return { value: Math.round(value * 100) / 100, cards, unpriced };
}
