import { useEffect, useState } from 'react';
import { DataTable } from './DataTable';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { AlertCircle } from 'lucide-react';
import type { Ingredient } from '../types';

const INVENTORY_CATEGORIES = ['Ingredient', 'Packaging', 'Condiment', 'Other'];

export function InventoryManagement() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isInventoryDialogOpen, setIsInventoryDialogOpen] = useState(false);
  const [editingInventory, setEditingInventory] = useState<Ingredient | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await window.electronAPI.getIngredients();
      setIngredients(data);
    } catch (e) {
      console.error('Failed to load ingredients', e);
      setError('Failed to load inventory data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const inventoryColumns = [
    {
      key: 'category',
      label: 'Category',
      sortable: true,
      render: (val: string | null | undefined) => (
        <Badge variant="outline">{val || 'Ingredient'}</Badge>
      ),
    },
    { key: 'name', label: 'Item Name', sortable: true },
    { key: 'unit', label: 'Unit', sortable: true },
    {
      key: 'stockQuantity',
      label: 'Quantity',
      sortable: true,
      render: (val: number, row: Ingredient) => (
        <div className="flex items-center gap-2">
          <span>{val}</span>
          {val <= row.reorderLevel && (
            <Badge variant="destructive" className="flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              Low Stock
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: 'supplier',
      label: 'Supplier',
      render: (val: string | null | undefined) => val?.trim() || 'N/A',
    },
    { key: 'reorderLevel', label: 'Reorder Level', sortable: true },
    {
      key: 'lastUpdated',
      label: 'Last Updated',
      sortable: true,
      render: (val: string | null | undefined) =>
        val ? new Date(val).toLocaleDateString() : '—',
    },
  ];

  const handleInventorySubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload = {
      name: formData.get('name') as string,
      unit: formData.get('unit') as string,
      stockQuantity: Number(formData.get('quantity') || 0),
      reorderLevel: Number(formData.get('reorderLevel') || 0),
      supplier: (formData.get('supplier') as string) || null,
      category: selectedCategory || 'Ingredient',
    };

    if (editingInventory) {
      window.electronAPI
        .updateIngredient(editingInventory.id, payload)
        .then(async () => {
          const data = await window.electronAPI.getIngredients();
          setIngredients(data);
          setIsInventoryDialogOpen(false);
          setEditingInventory(null);
          setSelectedCategory('');
        })
        .catch((err) => {
          console.error('Failed to update ingredient', err);
        });
    } else {
      window.electronAPI
        .addIngredient(payload)
        .then(async () => {
          const data = await window.electronAPI.getIngredients();
          setIngredients(data);
          setIsInventoryDialogOpen(false);
          setSelectedCategory('');
        })
        .catch((err) => {
          console.error('Failed to add ingredient', err);
        });
    }
  };

  const lowStockItems = ingredients.filter(
    (item) => item.stockQuantity <= item.reorderLevel
  );

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Inventory Management</h1>
        <p className="text-gray-600">Manage suppliers and inventory items with reorder tracking</p>
      </div>

      {lowStockItems.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <AlertCircle className="h-5 w-5" />
              Low Stock Alert
            </CardTitle>
            <CardDescription className="text-orange-700">
              {lowStockItems.length} item(s) are at or below reorder level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {lowStockItems.map((item) => (
                <div key={item.id} className="text-orange-800">
                  • {item.name}: {item.stockQuantity} {item.unit} (Reorder at{' '}
                  {item.reorderLevel})
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="inventory" className="space-y-4">
        <TabsList>
          <TabsTrigger value="inventory">Inventory Items</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory">
          <Card>
            <CardHeader>
              <CardTitle>Inventory Items</CardTitle>
              <CardDescription>Track stock levels and manage inventory items</CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <p className="mb-2 text-sm text-red-600">{error}</p>
              )}
              {loading ? (
                <p className="text-gray-500">Loading inventory…</p>
              ) : (
                <DataTable
                  data={ingredients}
                  columns={inventoryColumns}
                  onAdd={() => {
                    setEditingInventory(null);
                    setSelectedCategory('');
                    setIsInventoryDialogOpen(true);
                  }}
                  onEdit={(row) => {
                    setEditingInventory(row);
                    setSelectedCategory(row.category || 'Ingredient');
                    setIsInventoryDialogOpen(true);
                  }}
                  onDelete={async (row) => {
                    try {
                      await window.electronAPI.deleteIngredient(row.id);
                      const data = await window.electronAPI.getIngredients();
                      setIngredients(data);
                    } catch (err) {
                      console.error('Failed to delete ingredient', err);
                    }
                  }}
                  searchPlaceholder="Search inventory..."
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Inventory Dialog */}
      <Dialog open={isInventoryDialogOpen} onOpenChange={setIsInventoryDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingInventory ? 'Edit Inventory Item' : 'Add New Inventory Item'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleInventorySubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Category *</Label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {INVENTORY_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="name">Item Name *</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={editingInventory?.name}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="unit">Unit *</Label>
                <Input
                  id="unit"
                  name="unit"
                  defaultValue={editingInventory?.unit}
                  placeholder="kg, liters, pieces, etc."
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="quantity">Quantity *</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  defaultValue={
                    editingInventory?.stockQuantity !== undefined
                      ? editingInventory.stockQuantity
                      : undefined
                  }
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="supplier">Supplier (optional)</Label>
                <Input
                  id="supplier"
                  name="supplier"
                  defaultValue={editingInventory?.supplier ?? ''}
                  placeholder="Supplier name"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="reorderLevel">Reorder Level *</Label>
                <Input
                  id="reorderLevel"
                  name="reorderLevel"
                  type="number"
                  defaultValue={editingInventory?.reorderLevel}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsInventoryDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}