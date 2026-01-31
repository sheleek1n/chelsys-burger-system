import { useMemo, useState } from 'react';
import type { CartItem } from '../types';

type CheckoutResult = {
  success: boolean;
  message: string;
  orderId?: number;
  total?: number;
};

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  const total = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
      ),
    [items]
  );

  function addItem(newItem: Omit<CartItem, 'quantity'> & { quantity?: number }) {
    const quantity = newItem.quantity ?? 1;
    setItems((prev) => {
      const existing = prev.find((i) => i.menuItemId === newItem.menuItemId);
      if (existing) {
        return prev.map((i) =>
          i.menuItemId === newItem.menuItemId
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [
        ...prev,
        {
          menuItemId: newItem.menuItemId,
          name: newItem.name,
          unitPrice: newItem.unitPrice,
          quantity,
        },
      ];
    });
  }

  function removeItem(menuItemId: number) {
    setItems((prev) => prev.filter((i) => i.menuItemId !== menuItemId));
  }

  function clearCart() {
    setItems([]);
  }

  async function checkout(): Promise<CheckoutResult> {
    if (items.length === 0) {
      return { success: false, message: 'Cart is empty.' };
    }

    try {
      setIsCheckingOut(true);
      setLastError(null);

      const payload = items.map((item) => ({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        priceAtSale: item.unitPrice,
      }));

      const result = await window.electronAPI.createOrder(payload);

      clearCart();

      return {
        success: true,
        message: 'Order completed successfully.',
        orderId: result.orderId,
        total: result.total,
      };
    } catch (error) {
      console.error('Checkout failed', error);
      const message =
        error instanceof Error ? error.message : 'Failed to complete order.';
      setLastError(message);
      return { success: false, message };
    } finally {
      setIsCheckingOut(false);
    }
  }

  return {
    items,
    total,
    isCheckingOut,
    lastError,
    addItem,
    removeItem,
    clearCart,
    checkout,
  };
}

