import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import api from '../services/api';
import { useSettings } from './SettingsContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { settings } = useSettings();
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('lf_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('lf_cart', JSON.stringify(items));
  }, [items]);

  const addToCart = useCallback((product, quantity = 1) => {
    if (!product || product.isAvailable === false) return;
    setItems((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item._id === product._id
            ? { ...item, quantity: Math.min(50, item.quantity + quantity) }
            : item
        );
      }
      return [
        ...prev,
        {
          _id: product._id,
          name: product.name,
          price: Number(product.price),
          image: product.image,
          dietaryType: product.dietaryType || 'Veg',
          categoryName: product.category?.name || '',
          isAvailable: true,
          quantity,
        },
      ];
    });
  }, []);

  const addManyToCart = useCallback((newItems = []) => {
    setItems((prev) => {
      const next = [...prev];
      for (const incoming of newItems) {
        const id = incoming.product?._id || incoming.product || incoming._id;
        if (!id) continue;
        const idx = next.findIndex((i) => i._id === id);
        if (idx >= 0) {
          next[idx] = {
            ...next[idx],
            quantity: Math.min(50, next[idx].quantity + (incoming.quantity || 1)),
          };
        } else {
          next.push({
            _id: id,
            name: incoming.name,
            price: Number(incoming.price),
            image: incoming.image,
            dietaryType: incoming.dietaryType || 'Veg',
            categoryName: incoming.categoryName || '',
            isAvailable: true,
            quantity: incoming.quantity || 1,
          });
        }
      }
      return next;
    });
  }, []);

  const syncCartWithServer = useCallback(async () => {
    if (items.length === 0) return [];
    try {
      const { data } = await api.post('/orders/sync-cart', {
        items: items.map((i) => ({ productId: i._id, quantity: i.quantity })),
      });
      if (Array.isArray(data.items)) {
        setItems(data.items);
        return data.items;
      }
    } catch {
      // Keep local items if offline
    }
    return items;
  }, [items]);

  const updateQuantity = (productId, nextQty) => {
    const qty = Number(nextQty);
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item._id === productId ? { ...item, quantity: Math.min(50, qty) } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((item) => item._id !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const taxRate = Number(settings?.taxPercentage ?? 5);
    const taxAmount = Math.round((subtotal * taxRate) / 100);
    const hasUnavailableItems = items.some((item) => item.isAvailable === false);
    return {
      itemCount,
      subtotal,
      taxRate,
      taxAmount,
      pickupTotal: subtotal + taxAmount,
      hasUnavailableItems,
    };
  }, [items, settings]);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        addManyToCart,
        syncCartWithServer,
        updateQuantity,
        removeFromCart,
        clearCart,
        ...summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
