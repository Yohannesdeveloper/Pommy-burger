"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/lib/menu";

export type CartLine = {
  key: string;
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  choices: string[];
};

type CartContextValue = {
  cart: CartLine[];
  itemCount: number;
  subtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  lastAdded: string | null;
  dismissToast: () => void;
  addLine: (
    product: Product,
    choices?: string[],
    basePrice?: number,
    replacingKey?: string | null
  ) => void;
  changeQuantity: (key: string, delta: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "pomi-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<string | null>(null);

  useEffect(() => {
    let initialCart: CartLine[] = [];
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) initialCart = JSON.parse(saved) as CartLine[];
    } catch {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* Ignore private browsing storage errors. */
      }
    }
    queueMicrotask(() => {
      if (initialCart.length) setCart(initialCart);
      setStorageReady(true);
    });
  }, []);

  useEffect(() => {
    if (storageReady) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
      } catch {
        /* Ignore storage quota errors. */
      }
    }
  }, [cart, storageReady]);

  const addLine = useCallback(
    (
      product: Product,
      choices: string[] = [],
      basePrice = product.price,
      replacingKey?: string | null
    ) => {
      const key =
        replacingKey ??
        `${product.id}-${choices.slice().sort().join("-") || "classic"}`;
      setCart((previous) => {
        if (replacingKey) {
          return previous.map((line) =>
            line.key === replacingKey
              ? {
                  ...line,
                  productId: product.id,
                  name: product.name,
                  image: product.image,
                  price: basePrice,
                  choices,
                }
              : line
          );
        }
        const existing = previous.find((line) => line.key === key);
        if (existing) {
          return previous.map((line) =>
            line.key === key ? { ...line, quantity: line.quantity + 1 } : line
          );
        }
        return [
          ...previous,
          {
            key,
            productId: product.id,
            name: product.name,
            image: product.image,
            price: basePrice,
            quantity: 1,
            choices,
          },
        ];
      });
      setLastAdded(product.name);
    },
    []
  );

  useEffect(() => {
    if (!lastAdded) return;
    const timer = window.setTimeout(() => setLastAdded(null), 2600);
    return () => window.clearTimeout(timer);
  }, [lastAdded]);

  const dismissToast = useCallback(() => setLastAdded(null), []);

  const changeQuantity = useCallback((key: string, delta: number) => {
    setCart((previous) =>
      previous
        .map((line) =>
          line.key === key ? { ...line, quantity: line.quantity + delta } : line
        )
        .filter((line) => line.quantity > 0)
    );
  }, []);

  const removeLine = useCallback((key: string) => {
    setCart((previous) => previous.filter((line) => line.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const itemCount = useMemo(
    () => cart.reduce((sum, line) => sum + line.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, line) => sum + line.price * line.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      itemCount,
      subtotal,
      cartOpen,
      setCartOpen,
      lastAdded,
      dismissToast,
      addLine,
      changeQuantity,
      removeLine,
      clearCart,
    }),
    [cart, itemCount, subtotal, cartOpen, lastAdded, dismissToast, addLine, changeQuantity, removeLine, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
