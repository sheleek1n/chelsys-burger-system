import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import type { MenuItemWithRecipes } from '../types';

// Re-export for consumers that import from MenuGrid
export type { MenuItemWithRecipes } from '../types';

type MenuGridProps = {
  items: MenuItemWithRecipes[];
  onAddItem?: (item: MenuItemWithRecipes) => void;
};

export function MenuGrid({ items, onAddItem }: MenuGridProps) {
  if (!items || items.length === 0) {
    return (
      <div className="p-4 text-sm text-muted-foreground">
        No menu items found. Add items in the Menu Management section.
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="mb-4 text-xl font-semibold text-foreground">
        Menu &amp; Recipes
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => (
          <Card
            key={item.id}
            className="flex flex-col"
          >
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between gap-2 text-base">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="truncate">{item.name}</span>
                  <span className="mt-1 text-xs text-muted-foreground">
                    {item.category}
                  </span>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-sm font-semibold text-primary">
                    ₱{item.price.toFixed(2)}
                  </span>
                  {onAddItem && (
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-7 w-7"
                      onClick={() => onAddItem(item)}
                    >
                      <span className="text-lg leading-none">+</span>
                    </Button>
                  )}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="mb-1 text-xs font-medium text-muted-foreground">
                Recipe Ingredients
              </div>
              {item.ingredients.length === 0 ? (
                <div className="text-xs text-muted-foreground">
                  No recipe defined for this item.
                </div>
              ) : (
                <div className="flex flex-wrap gap-1">
                  {item.ingredients.map((ingredient) => (
                    <Badge
                      key={ingredient.id}
                      variant="outline"
                      className="text-[11px] font-normal"
                    >
                      <span className="mr-1">{ingredient.name}</span>
                      <span className="text-muted-foreground">
                        {ingredient.quantityNeeded}
                        {ingredient.unit} · stock {ingredient.stockQuantity}
                        {ingredient.unit}
                      </span>
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

