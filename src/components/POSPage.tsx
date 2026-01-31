import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { MenuGrid } from './MenuGrid';
import type { MenuItemWithRecipes } from '../types';
import { useCart } from '../hooks/useCart';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { toast } from 'sonner';

export interface POSPageProps {
  onBack: () => void;
}

export function POSPage({ onBack }: POSPageProps) {
  const [menuItems, setMenuItems] = useState<MenuItemWithRecipes[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const {
    items: cartItems,
    total,
    isCheckingOut,
    lastError,
    addItem,
    removeItem,
    checkout,
  } = useCart();

  useEffect(() => {
    let mounted = true;

    async function loadMenu() {
      try {
        setLoading(true);
        setError(null);

        const data = await window.electronAPI.getMenuItems();
        if (mounted) {
          setMenuItems(data);
        }
      } catch (err) {
        console.error('Failed to load menu items for POS', err);
        if (mounted) {
          setError('Failed to load menu items.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadMenu();

    return () => {
      mounted = false;
    };
  }, []);

  const handleAddToCart = (item: MenuItemWithRecipes) => {
    addItem({
      menuItemId: item.id,
      name: item.name,
      unitPrice: item.price,
    });
  };

  const handleCheckout = async () => {
    const result = await checkout();

    if (result.success) {
      toast.success(
        `Order completed. Total ₱${(result.total ?? 0).toFixed(2)}`
      );
    } else {
      toast.error(result.message || 'Failed to complete order.');
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center border-b border-border px-4 py-2">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>
      <div className="flex flex-1 gap-4 p-4 min-h-0">
      {/* Left: Menu */}
      <div className="flex-1 min-w-0">
        {loading && (
          <div className="p-4 text-sm text-muted-foreground">
            Loading menu…
          </div>
        )}
        {error && !loading && (
          <div className="p-4 text-sm text-red-500">
            {error}
          </div>
        )}
        {!loading && !error && (
          <MenuGrid
            items={menuItems}
            onAddItem={handleAddToCart}
          />
        )}
      </div>

      {/* Right: Cart */}
      <div className="w-full max-w-sm">
        <Card className="h-full flex flex-col">
          <CardHeader>
            <CardTitle>Cart</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-3">
            <ScrollArea className="flex-1 rounded-md border border-border p-2">
              {cartItems.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  No items in cart. Tap + on a menu item to add it here.
                </div>
              ) : (
                <div className="space-y-2">
                  {cartItems.map((item) => (
                    <div
                      key={item.menuItemId}
                      className="flex items-center justify-between gap-2 rounded-md bg-muted px-2 py-1.5 text-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">
                          {item.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {item.quantity} × ₱{item.unitPrice.toFixed(2)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">
                          ₱{(item.unitPrice * item.quantity).toFixed(2)}
                        </span>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          onClick={() => removeItem(item.menuItemId)}
                        >
                          ×
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            <Separator />

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total</span>
                <span className="text-lg font-semibold">
                  ₱{total.toFixed(2)}
                </span>
              </div>

              {lastError && (
                <div className="text-xs text-red-500">
                  {lastError}
                </div>
              )}

              <Button
                className="w-full"
                onClick={handleCheckout}
                disabled={cartItems.length === 0 || isCheckingOut}
              >
                {isCheckingOut ? 'Processing…' : 'Checkout'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      </div>
    </div>
  );
}

