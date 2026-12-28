"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { cartLineKey } from "@/lib/menu";

export type CartLine = {
  dishId: string;
  variantId?: string;
  groupId?: string;
  slug: string;
  name: string;
  priceCents: number;
  quantity: number;
  notes?: string;
  photoUrl?: string | null;
};

type CartContextValue = {
  items: CartLine[];
  add: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  addMany: (lines: Array<Omit<CartLine, "quantity"> & { quantity?: number }>) => void;
  setQty: (lineKey: string, quantity: number) => void;
  remove: (lineKeys: string[]) => void;
  undoAdd: (lineKeys: string[]) => void;
  clear: () => void;
  total: number;
  badgeCount: number;
  lastAddedAt: number;
  tableToken?: string;
  tableNumber?: number;
  setTable: (token: string, number: number) => void;
  ready: boolean;
};

const CartContext = createContext<CartContextValue | null>(null);
const KEY = "nopegali_cart";
const TABLE_KEY = "nopegali_table";
const TABLE_NUMBER_KEY = "nopegali_table_number";
/** placeOrderAction plafonne chaque ligne à 20 : le panier applique la même limite pour que le total reste exact. */
export const MAX_LINE_QTY = 20;

function removeLines(items: CartLine[], lineKeys: string[]) {
  const kept = items.filter((item) => !lineKeys.includes(cartLineKey(item)));
  return kept.map((item) => {
    const isPaired = item.groupId && kept.some((other) => other !== item && other.groupId === item.groupId);
    // La cuisine lit cette note : elle ne doit pas citer un plat retiré.
    return item.groupId && !isPaired ? { ...item, notes: undefined } : item;
  });
}

function countCartSelections(items: CartLine[]) {
  const grouped = new Map<string, number>();
  let total = 0;
  for (const item of items) {
    if (item.groupId) {
      grouped.set(item.groupId, Math.max(grouped.get(item.groupId) ?? 0, item.quantity));
    } else {
      total += item.quantity;
    }
  }
  for (const qty of grouped.values()) {
    total += qty;
  }
  return total;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [tableToken, setTableToken] = useState<string | undefined>();
  const [tableNumber, setTableNumber] = useState<number | undefined>();
  const [ready, setReady] = useState(false);
  const [lastAddedAt, setLastAddedAt] = useState(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const table = localStorage.getItem(TABLE_KEY);
      const number = Number(localStorage.getItem(TABLE_NUMBER_KEY));
      // Hydration from localStorage must happen after mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- cart persistence is browser-only
      if (raw) setItems(JSON.parse(raw) as CartLine[]);
      if (table && number) {
        setTableToken(table);
        setTableNumber(number);
      }
    } catch {
      // Ignore invalid localStorage payload.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      tableToken,
      tableNumber,
      add: (line, quantity = 1) => {
        setItems((current) => {
          const key = cartLineKey(line);
          const existing = current.find((item) => cartLineKey(item) === key);
          if (existing) {
            return current.map((item) =>
              cartLineKey(item) === key ? { ...item, quantity: Math.min(MAX_LINE_QTY, item.quantity + quantity) } : item,
            );
          }
          return [...current, { ...line, quantity }];
        });
        setLastAddedAt(Date.now());
      },
      addMany: (lines) => {
        setItems((current) => {
          const next = [...current];
          for (const rawLine of lines) {
            const quantity = rawLine.quantity ?? 1;
            const line: CartLine = { ...rawLine, quantity };
            const key = cartLineKey(line);
            const idx = next.findIndex((item) => cartLineKey(item) === key);
            if (idx >= 0) {
              next[idx] = { ...next[idx], quantity: Math.min(MAX_LINE_QTY, next[idx].quantity + quantity) };
            } else {
              next.push(line);
            }
          }
          return next;
        });
        setLastAddedAt(Date.now());
      },
      setQty: (lineKey, quantity) => {
        setItems((current) =>
          quantity <= 0
            ? removeLines(current, [lineKey])
            : current.map((item) =>
                cartLineKey(item) === lineKey ? { ...item, quantity: Math.min(MAX_LINE_QTY, quantity) } : item,
              ),
        );
      },
      remove: (lineKeys) => setItems((current) => removeLines(current, lineKeys)),
      undoAdd: (lineKeys) => {
        setItems((current) => {
          const emptied = current
            .filter((item) => lineKeys.includes(cartLineKey(item)) && item.quantity <= 1)
            .map(cartLineKey);
          return removeLines(current, emptied).map((item) =>
            lineKeys.includes(cartLineKey(item)) ? { ...item, quantity: item.quantity - 1 } : item,
          );
        });
      },
      clear: () => setItems([]),
      setTable: (token, number) => {
        setTableToken(token);
        setTableNumber(number);
        localStorage.setItem(TABLE_KEY, token);
        localStorage.setItem(TABLE_NUMBER_KEY, String(number));
      },
      total: items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0),
      badgeCount: countCartSelections(items),
      lastAddedAt,
      ready,
    }),
    [items, tableToken, tableNumber, lastAddedAt, ready],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("CartProvider manquant");
  return ctx;
}
