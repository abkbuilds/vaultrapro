// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface GetCardInput {
  id: string;
}
export interface GetCardOutput {
  card: {
    id: string;
    name: string;
    nativeName: string | null;
    language: string;
    setName: string;
    setCode: string | null;
    number: string;
    rarity: string | null;
    image: string | null;
    price: number | null;
    change7d: number | null;
    printing: string;
  };
  artist: string | null;
  hp: number | null;
  historySource: string | null;
  history: {
    date: string;
    price: number;
  }[];
}
/** One card with its recorded price history. Only stored real readings; nothing is estimated. */
export function getCard(input: GetCardInput): Promise<GetCardOutput> {
  const { id, ...rest } = input;
  return api.get<GetCardOutput>(`/api/public/cards/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface ListAdvisorPicksOutput {
  pickedOn: string | null;
  picks: {
    id: string;
    itemId: string;
    kind: string;
    name: string;
    setName: string | null;
    image: string | null;
    priceAtPick: number;
    score: number;
    recommendation: string;
    riskLevel: string;
    confidence: number;
    thesis: string | null;
  }[];
}
/** The latest daily Advisor picks, scored from real recorded prices. */
export function listAdvisorPicks(): Promise<ListAdvisorPicksOutput> {
  return api.get<ListAdvisorPicksOutput>(`/api/public/advisor-picks`);
}

export interface ListMoversInput {
  window: "24h" | "7d" | "30d";
  language: "EN" | "JP";
}
export interface ListMoversOutput {
  gainers: {
    cardId: string;
    name: string;
    setName: string;
    setCode: string | null;
    number: string;
    language: string;
    image: string | null;
    price: number;
    fromPrice: number | null;
    changePct: number;
    source: string | null;
  }[];
  losers: {
    cardId: string;
    name: string;
    setName: string;
    setCode: string | null;
    number: string;
    language: string;
    image: string | null;
    price: number;
    fromPrice: number | null;
    changePct: number;
    source: string | null;
  }[];
}
/** Biggest real price moves over a day, a week or a month. */
export function listMovers(input: ListMoversInput): Promise<ListMoversOutput> {
  return api.get<ListMoversOutput>(`/api/public/movers` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface SearchCardsInput {
  query?: string;
  language?: "all" | "EN" | "JP";
  /**
   * @maxItems 200
   */
  ids?: string[];
  page?: number;
}
export interface SearchCardsOutput {
  cards: {
    id: string;
    name: string;
    nativeName: string | null;
    language: string;
    setName: string;
    setCode: string | null;
    number: string;
    rarity: string | null;
    image: string | null;
    price: number | null;
    change7d: number | null;
    printing: string;
  }[];
  hasMore: boolean;
}
/** Search the card catalogue by name, set code or number, or look cards up by id. */
export function searchCards(input: SearchCardsInput = {}): Promise<SearchCardsOutput> {
  return api.get<SearchCardsOutput>(`/api/public/cards` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}
