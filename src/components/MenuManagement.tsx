import { useState, useEffect } from 'react';
import { DataTable } from './DataTable';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { Pricing } from '../types/schema';
import type { MenuItemWithRecipes, Ingredient } from '../types';

const MENU_CATEGORIES = ['Burger', 'Side', 'Beverage', 'Appetizer', 'Dessert', 'Main Course'];

const mockPricingData: Pricing[] = [
  { PricingID: 1, MenuID: 1, EffectiveDate: '2025-11-01', Price: 12.99, DiscountPercent: 0, Region: 'Downtown', IsCurrent: true },
  { PricingID: 2, MenuID: 1, EffectiveDate: '2025-10-01', Price: 11.99, DiscountPercent: 10, Region: 'Suburbs', IsCurrent: true },
  { PricingID: 3, MenuID: 2, EffectiveDate: '2025-11-01', Price: 8.50, DiscountPercent: 0, Region: 'Downtown', IsCurrent: true },
];

type RecipeLine = { ingredientId: number; quantity: number };

export function MenuManagement() {
  const [menuItems, setMenuItems] = useState<MenuItemWithRecipes[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [pricingData, setPricingData] = useState<Pricing[]>(mockPricingData);
  const [isMenuDialogOpen, setIsMenuDialogOpen] = useState(false);
  const [isPricingDialogOpen, setIsPricingDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuItemWithRecipes | null>(null);
  const [editingPricing, setEditingPricing] = useState<Pricing | null>(null);

  // Recipe builder state (for Add dialog)
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [recipeLines, setRecipeLines] = useState<RecipeLine[]>([]);
  const [selectedIngredientId, setSelectedIngredientId] = useState<string>('');
  const [selectedQuantity, setSelectedQuantity] = useState('');

  const loadMenuItems = () => {
    window.electronAPI.getMenuItems().then(setMenuItems);
  };

  useEffect(() => {
    loadMenuItems();
  }, []);

  const loadIngredients = () => {
    window.electronAPI.getIngredients().then(setIngredients);
  };

  useEffect(() => {
    loadIngredients();
  }, []);

  const menuColumns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Item Name', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'price', label: 'Price', sortable: true, render: (val: number) => `₱${Number(val).toFixed(2)}` },
    {
      key: 'ingredients',
      label: 'Recipe',
      render: (_val: unknown, row: MenuItemWithRecipes) =>
        row.ingredients?.length ? (
          <span className="text-muted-foreground text-sm">
            {row.ingredients.length} ingredient(s)
          </span>
        ) : (
          <span className="text-muted-foreground text-sm">No recipe</span>
        ),
    },
  ];

  const pricingColumns = [
    { key: 'PricingID', label: 'Pricing ID', sortable: true },
    {
      key: 'MenuID',
      label: 'Menu Item',
      render: (val: number) => {
        const item = menuItems.find((m) => m.id === val);
        return item?.name ?? `Menu #${val}`;
      },
    },
    { key: 'EffectiveDate', label: 'Effective Date', sortable: true },
    { key: 'Price', label: 'Price', sortable: true, render: (val: number) => `₱${val.toFixed(2)}` },
    { key: 'DiscountPercent', label: 'Discount %', sortable: true, render: (val: number) => `${val}%` },
    { key: 'Region', label: 'Region', sortable: true },
    {
      key: 'IsCurrent',
      label: 'Current',
      render: (val: boolean) => (
        <Badge variant={val ? 'default' : 'outline'}>
          {val ? 'Current' : 'Historical'}
        </Badge>
      ),
    },
  ];

  const handleDeleteMenu = (row: MenuItemWithRecipes) => {
    window.electronAPI.deleteMenuItem(row.id).then(loadMenuItems);
  };

  const openAddDialog = () => {
    setNewName('');
    setNewCategory('');
    setNewPrice('');
    setRecipeLines([]);
    setSelectedIngredientId('');
    setSelectedQuantity('');
    setEditingMenu(null);
    setIsMenuDialogOpen(true);
  };

  const addRecipeLine = () => {
    const id = parseInt(selectedIngredientId, 10);
    const qty = parseFloat(selectedQuantity);
    if (!id || isNaN(qty) || qty <= 0) return;
    const existing = recipeLines.find((r) => r.ingredientId === id);
    if (existing) {
      setRecipeLines(
        recipeLines.map((r) =>
          r.ingredientId === id ? { ...r, quantity: r.quantity + qty } : r
        )
      );
    } else {
      setRecipeLines([...recipeLines, { ingredientId: id, quantity: qty }]);
    }
    setSelectedIngredientId('');
    setSelectedQuantity('');
  };

  const removeRecipeLine = (ingredientId: number) => {
    setRecipeLines(recipeLines.filter((r) => r.ingredientId !== ingredientId));
  };

  const handleAddMenuSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = newName.trim();
    const category = newCategory || MENU_CATEGORIES[0];
    const price = parseFloat(newPrice);
    if (!name || isNaN(price) || price < 0) return;

    window.electronAPI
      .addMenuItem({
        name,
        category,
        price,
        recipe: recipeLines.map((r) => ({ ingredientId: r.ingredientId, quantity: r.quantity })),
      })
      .then(() => {
        loadMenuItems();
        setIsMenuDialogOpen(false);
      });
  };

  const openEditDialog = (row: MenuItemWithRecipes) => {
    setEditingMenu(row);
    setIsEditDialogOpen(true);
  };

  const handleEditMenuSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingMenu) return;
    const formData = new FormData(e.currentTarget);
    const name = (formData.get('name') as string)?.trim();
    const price = parseFloat(formData.get('price') as string);
    if (!name || isNaN(price) || price < 0) return;

    window.electronAPI.updateMenuItem(editingMenu.id, { name, price }).then(() => {
      loadMenuItems();
      setIsEditDialogOpen(false);
      setEditingMenu(null);
    });
  };

  const handlePricingSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newPricing: Pricing = {
      PricingID: editingPricing?.PricingID ?? pricingData.length + 1,
      MenuID: parseInt(formData.get('MenuID') as string),
      EffectiveDate: formData.get('EffectiveDate') as string,
      Price: parseFloat(formData.get('Price') as string),
      DiscountPercent: parseFloat(formData.get('DiscountPercent') as string),
      Region: formData.get('Region') as string,
      IsCurrent: formData.get('IsCurrent') === 'on',
    };

    if (editingPricing) {
      setPricingData(
        pricingData.map((p) => (p.PricingID === editingPricing.PricingID ? newPricing : p))
      );
    } else {
      setPricingData([...pricingData, newPricing]);
    }
    setIsPricingDialogOpen(false);
    setEditingPricing(null);
  };

  const getIngredient = (id: number) => ingredients.find((i) => i.id === id);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Menu & Pricing Management</h1>
        <p className="text-gray-600">Manage menu items, recipes, and pricing</p>
      </div>

      <Tabs defaultValue="menu" className="space-y-4">
        <TabsList>
          <TabsTrigger value="menu">Menu Items</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
        </TabsList>

        <TabsContent value="menu">
          <Card>
            <CardHeader>
              <CardTitle>Menu Items</CardTitle>
              <CardDescription>
                Manage menu items, categories, and recipes (ingredients per item)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={menuItems}
                columns={menuColumns}
                onAdd={openAddDialog}
                onEdit={openEditDialog}
                onDelete={handleDeleteMenu}
                searchPlaceholder="Search menu items..."
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pricing">
          <Card>
            <CardHeader>
              <CardTitle>Pricing Management</CardTitle>
              <CardDescription>Configure regional pricing and discounts (mock data)</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={pricingData}
                columns={pricingColumns}
                onAdd={() => {
                  setEditingPricing(null);
                  setIsPricingDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingPricing(row);
                  setIsPricingDialogOpen(true);
                }}
                onDelete={(row) =>
                  setPricingData(pricingData.filter((p) => p.PricingID !== row.PricingID))
                }
                searchPlaceholder="Search pricing..."
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add New Menu Item (Recipe Builder) Dialog */}
      <Dialog open={isMenuDialogOpen} onOpenChange={setIsMenuDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Menu Item</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddMenuSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Classic Burger"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label>Category *</Label>
                <Select value={newCategory} onValueChange={setNewCategory} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {MENU_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="price">Price *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="border-t pt-4 space-y-3">
                <Label>Recipe (ingredients)</Label>
                <div className="flex flex-wrap items-end gap-2">
                  <Select value={selectedIngredientId} onValueChange={setSelectedIngredientId}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Select ingredient" />
                    </SelectTrigger>
                    <SelectContent>
                      {ingredients.map((ing) => (
                        <SelectItem key={ing.id} value={String(ing.id)}>
                          {ing.name} ({ing.unit})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="Qty"
                    className="w-24"
                    value={selectedQuantity}
                    onChange={(e) => setSelectedQuantity(e.target.value)}
                  />
                  <Button type="button" variant="secondary" onClick={addRecipeLine}>
                    Add
                  </Button>
                </div>
                {recipeLines.length > 0 && (
                  <ul className="space-y-1.5 mt-2">
                    {recipeLines.map((line) => {
                      const ing = getIngredient(line.ingredientId);
                      return (
                        <li
                          key={line.ingredientId}
                          className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                        >
                          <span>
                            {ing?.name ?? `ID ${line.ingredientId}`} – {line.quantity}
                            {ing?.unit ?? ' pcs'}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => removeRecipeLine(line.ingredientId)}
                          >
                            Remove
                          </Button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsMenuDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Menu Item (name/price only) Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Menu Item</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditMenuSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">Name *</Label>
                <Input
                  id="edit-name"
                  name="name"
                  defaultValue={editingMenu?.name}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-price">Price *</Label>
                <Input
                  id="edit-price"
                  name="price"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={editingMenu?.price}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Pricing Dialog (unchanged) */}
      <Dialog open={isPricingDialogOpen} onOpenChange={setIsPricingDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingPricing ? 'Edit Pricing' : 'Add New Pricing'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handlePricingSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="MenuID">Menu Item * (FK)</Label>
                <Select name="MenuID" defaultValue={editingPricing?.MenuID.toString()} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select menu item" />
                  </SelectTrigger>
                  <SelectContent>
                    {menuItems.map((item) => (
                      <SelectItem key={item.id} value={item.id.toString()}>
                        {item.name} (ID: {item.id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="EffectiveDate">Effective Date *</Label>
                <Input
                  id="EffectiveDate"
                  name="EffectiveDate"
                  type="date"
                  defaultValue={editingPricing?.EffectiveDate}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Price">Price *</Label>
                <Input
                  id="Price"
                  name="Price"
                  type="number"
                  step="0.01"
                  defaultValue={editingPricing?.Price}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="DiscountPercent">Discount %</Label>
                <Input
                  id="DiscountPercent"
                  name="DiscountPercent"
                  type="number"
                  step="0.01"
                  defaultValue={editingPricing?.DiscountPercent ?? 0}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Region">Region *</Label>
                <Input id="Region" name="Region" defaultValue={editingPricing?.Region} required />
              </div>
              <div className="flex items-center gap-2">
                <Switch id="IsCurrent" name="IsCurrent" defaultChecked={editingPricing?.IsCurrent ?? true} />
                <Label htmlFor="IsCurrent">Is Current</Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsPricingDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
