"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = {
  dishId: string;
  slug: string;
  name: string;
  priceCents: number;
  quantity: number;
  notes?: string;
};

type CartContextValue = {
  items: CartLine[];
  add: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  setQty: (dishId: string, quantity: number) => void;
  clear: () => void;
  total: number;
  tableToken?: string;
  setTableToken: (token?: string) => void;
  ready: boolean;
};

const CartContext = createContext<CartContextValue | null>(null);
const KEY = "nopegali_cart";
const TABLE_KEY = "nopegali_table";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [tableToken, setTableTokenState] = useState<string | undefined>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) setItems(JSON.parse(raw) as CartLine[]);
    setTableTokenState(localStorage.getItem(TABLE_KEY) ?? undefined);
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
      add: (line, quantity = 1) => {
        setItems((current) => {
          const existing = current.find((item) => item.dishId === line.dishId);
          if (existing) {
            return current.map((item) =>
              item.dishId === line.dishId
                ? { ...item, quantity: item.quantity + quantity }
                : item,
            );
          }
          return [...current, { ...line, quantity }];
        });
      },
      setQty: (dishId, quantity) => {
        setItems((current) =>
          quantity <= 0
            ? current.filter((item) => item.dishId !== dishId)
            : current.map((item) => (item.dishId === dishId ? { ...item, quantity } : item)),
        );
      },
      clear: () => setItems([]),
      setTableToken: (token) => {
        setTableTokenState(token);
        if (token) localStorage.setItem(TABLE_KEY, token);
        else localStorage.removeItem(TABLE_KEY);
      },
      total: items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0),
      ready,
    }),
    [items, tableToken, ready],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("CartProvider manquant");
  return ctx;
}
