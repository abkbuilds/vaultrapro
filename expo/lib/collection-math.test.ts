import { expect, test } from "bun:test";

import { collectionValue } from "./collection-math";

test("only cards with a real price add to the total", () => {
  const out = collectionValue(
    [
      { cardId: "a", quantity: 2 },
      { cardId: "b", quantity: 1 },
      { cardId: "c", quantity: 3 },
    ],
    { a: 10.5, b: null, c: 0 },
  );
  expect(out).toEqual({ value: 21, cards: 6, unpriced: 4 });
});
