import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

const KEY = "vaultra.collection.v1";

export type CollectionEntry = {
  cardId: string;
  quantity: number;
  addedAt: string;
  // Kept so the list draws at once, before fresh prices arrive.
  name: string;
  image: string | null;
  setCode: string | null;
  setName: string;
  number: string;
  language: string;
};

export type CardSnapshot = Omit<CollectionEntry, "quantity" | "addedAt">;

type Ctx = {
  ready: boolean;
  entries: CollectionEntry[];
  quantityOf: (cardId: string) => number;
  add: (card: CardSnapshot) => void;
  /** Takes one copy away; the entry goes when none are left. */
  removeOne: (cardId: string) => void;
  remove: (cardId: string) => void;
  restore: (entries: CollectionEntry[]) => void;
};

const CollectionContext = createContext<Ctx | null>(null);

export function CollectionProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<CollectionEntry[]>([]);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setEntries(JSON.parse(raw) as CollectionEntry[]);
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(entries)).catch(() => {});
  }, [entries]);

  const add = useCallback((card: CardSnapshot) => {
    setEntries((prev) => {
      const found = prev.find((e) => e.cardId === card.cardId);
      if (found) return prev.map((e) => (e.cardId === card.cardId ? { ...e, quantity: e.quantity + 1 } : e));
      return [{ ...card, quantity: 1, addedAt: new Date().toISOString() }, ...prev];
    });
  }, []);

  const removeOne = useCallback((cardId: string) => {
    setEntries((prev) =>
      prev.flatMap((e) => (e.cardId !== cardId ? [e] : e.quantity > 1 ? [{ ...e, quantity: e.quantity - 1 }] : [])),
    );
  }, []);

  const remove = useCallback((cardId: string) => setEntries((prev) => prev.filter((e) => e.cardId !== cardId)), []);
  const restore = useCallback((next: CollectionEntry[]) => setEntries(next), []);

  const value = useMemo<Ctx>(
    () => ({
      ready,
      entries,
      quantityOf: (cardId) => entries.find((e) => e.cardId === cardId)?.quantity ?? 0,
      add,
      removeOne,
      remove,
      restore,
    }),
    [ready, entries, add, removeOne, remove, restore],
  );

  return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>;
}

export function useCollection(): Ctx {
  const ctx = useContext(CollectionContext);
  if (!ctx) throw new Error("useCollection must be used inside CollectionProvider");
  return ctx;
}
