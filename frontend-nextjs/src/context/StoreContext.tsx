'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Product, User } from '@/lib/api';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface StoreContextType {
  user: User | null;
  token: string | null;
  /** true cuando ya se leyó la sesión guardada (evita parpadeos de "sin sesión"). */
  ready: boolean;
  cart: CartItem[];
  cartCount: number;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  loginUser: (userData: User, authToken: string) => void;
  logoutUser: () => void;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalAmount: number;
}

const StoreContext = createContext<StoreContextType>({} as StoreContextType);

export const StoreProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('client_token');
      const savedUser = localStorage.getItem('client_user');
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser) as User);
      }
    } catch {
      localStorage.removeItem('client_token');
      localStorage.removeItem('client_user');
    } finally {
      setReady(true);
    }
  }, []);

  const loginUser = (userData: User, authToken: string) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('client_token', authToken);
    localStorage.setItem('client_user', JSON.stringify(userData));
  };

  const logoutUser = () => {
    setUser(null);
    setToken(null);
    setCart([]);
    setCartOpen(false);
    localStorage.removeItem('client_token');
    localStorage.removeItem('client_user');
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product._id === product._id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((i) =>
          i.product._id === product._id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      if (product.stock <= 0) return prev;
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product._id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product._id === productId
            ? { ...i, quantity: Math.min(quantity, i.product.stock) }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const clearCart = () => setCart([]);

  const totalAmount =
    Math.round(cart.reduce((acc, item) => acc + Number(item.product.price) * item.quantity, 0) * 100) / 100;
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        user,
        token,
        ready,
        cart,
        cartCount,
        cartOpen,
        openCart: () => setCartOpen(true),
        closeCart: () => setCartOpen(false),
        loginUser,
        logoutUser,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalAmount,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
