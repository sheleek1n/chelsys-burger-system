import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { DataTable } from './DataTable';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import type { MenuItemWithRecipes, Ingredient } from '../types';

const MENU_CATEGORIES = ['Burger', 'Side', 'Beverage', 'Appetizer', 'Dessert', 'Main Course'];
const INGREDIENT_CATEGORIES = ['Ingredient', 'Packaging', 'Condiment', 'Other'];

type RecipeLine = { ingredientId: number; quantity: number };

export function MenuManagement() {
  const [menuItems, setMenuItems] = useState<MenuItemWithRecipes[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [isMenuDialogOpen, setIsMenuDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuItemWithRecipes | null>(null);

  // Recipe builder state (for Add dialog)
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [recipeLines, setRecipeLines] = useState<RecipeLine[]>([]);
  const [selectedIngredientId, setSelectedIngredientId] = useState<string>('');
  const [selectedQuantity, setSelectedQuantity] = useState('');

  // Create New Ingredient modal state
  const [isNewIngredientOpen, setIsNewIngredientOpen] = useState(false);
  const [newIngName, setNewIngName] = useState('');
  const [newIngUnit, setNewIngUnit] = useState('');
  const [newIngCategory, setNewIngCategory] = useState('Ingredient');
  const [newIngStock, setNewIngStock] = useState('');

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

  // Simplified pricing columns — derived from menuItems, no separate dataset
  const pricingColumns = [
    { key: 'name', label: 'Item Name', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'price', label: 'Price', sortable: true, render: (val: number) => `₱${Number(val).toFixed(2)}` },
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

  const getIngredient = (id: number) => ingredients.find((i) => i.id === id);

  // Create New Ingredient handler
  const handleCreateIngredient = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = newIngName.trim();
    const unit = newIngUnit.trim();
    const stock = parseFloat(newIngStock);
    if (!name || !unit) return;

    try {
      const created = await window.electronAPI.addIngredient({
        name,
        unit,
        stockQuantity: isNaN(stock) ? 0 : stock,
        reorderLevel: 20,
        category: newIngCategory || 'Ingredient',
      });
      // Refresh ingredient list
      await loadIngredients();
      // Auto-select the newly created ingredient
      setSelectedIngredientId(String(created.id));
      // Close the nested dialog
      setIsNewIngredientOpen(false);
      setNewIngName('');
      setNewIngUnit('');
      setNewIngCategory('Ingredient');
      setNewIngStock('');
    } catch (err) {
      console.error('Failed to create ingredient', err);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Menu & Pricing Management</h1>
        <p className="text-gray-600">Manage menu items, recipes, and pricing</p>
      </div>

      <Tabs defaultValue="menu" className="space-y-4" onValueChange={(val) => {
        // Re-fetch data when switching to pricing tab for fresh data
        if (val === 'pricing') loadMenuItems();
      }}>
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
              <CardTitle>Pricing Overview</CardTitle>
              <CardDescription>Current menu pricing — add or edit items in the Menu tab</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={menuItems}
                columns={pricingColumns}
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
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      setNewIngName('');
                      setNewIngUnit('');
                      setNewIngCategory('Ingredient');
                      setNewIngStock('');
                      setIsNewIngredientOpen(true);
                    }}
                    title="Create New Ingredient"
                  >
                    <Plus className="h-4 w-4" />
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

      {/* Create New Ingredient Modal */}
      <Dialog open={isNewIngredientOpen} onOpenChange={setIsNewIngredientOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Ingredient</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateIngredient}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="ing-name">Name *</Label>
                <Input
                  id="ing-name"
                  value={newIngName}
                  onChange={(e) => setNewIngName(e.target.value)}
                  placeholder="e.g. Lettuce"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ing-unit">Unit *</Label>
                <Input
                  id="ing-unit"
                  value={newIngUnit}
                  onChange={(e) => setNewIngUnit(e.target.value)}
                  placeholder="g, pcs, ml, etc."
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label>Category</Label>
                <Select value={newIngCategory} onValueChange={setNewIngCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {INGREDIENT_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ing-stock">Initial Stock</Label>
                <Input
                  id="ing-stock"
                  type="number"
                  value={newIngStock}
                  onChange={(e) => setNewIngStock(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsNewIngredientOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save & Select</Button>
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
    </div>
  );
}
