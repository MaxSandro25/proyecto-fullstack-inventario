'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';

interface CartItem {
  product: any;
  quantity: number;
}

interface StoreContextType {
  user: any;
  token: string | null;
  cart: CartItem[];
  loginUser: (userData: any, authToken: string) => void;
  logoutUser: () => void;
  addToCart: (product: any) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  totalAmount: number;
}

const StoreContext = createContext<StoreContextType>({} as StoreContextType);

export const StoreProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const savedToken = localStorage.getItem('client_token');
    const savedUser = localStorage.getItem('client_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const loginUser = (userData: any, authToken: string) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('client_token', authToken);
    localStorage.setItem('client_user', JSON.stringify(userData));
  };

  const logoutUser = () => {
    setUser(null);
    setToken(null);
    setCart([]);
    localStorage.removeItem('client_token');
    localStorage.removeItem('client_user');
  };

  const addToCart = (product: any) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product._id === product._id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((i) =>
          i.product._id === product._id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product._id !== productId));
  };

  const clearCart = () => setCart([]);

  const totalAmount = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{ user, token, cart, loginUser, logoutUser, addToCart, removeFromCart, clearCart, totalAmount }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
