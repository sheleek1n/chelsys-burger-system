import { useState } from 'react';
import { DataTable } from './DataTable';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { AlertCircle, Check, X } from 'lucide-react';
import { Supplier, InventoryItem } from '../types/schema';

const mockSupplierData: Supplier[] = [
  { SupplierID: 1, SupplierName: 'Fresh Foods Inc', ContactPerson: 'Robert Brown', PhoneNumber: '555-1001', Email: 'robert@freshfoods.com', Address: '123 Market St, City' },
  { SupplierID: 2, SupplierName: 'Quality Meats Co', ContactPerson: 'Lisa White', PhoneNumber: '555-1002', Email: 'lisa@qualitymeats.com', Address: '456 Industrial Rd, City' },
];

const mockInventoryData: InventoryItem[] = [
  { InventoryID: 1, SupplierID: 1, ItemName: 'Tomatoes', Unit: 'kg', Quantity: 50, ReorderLevel: 20, LastUpdated: '2025-11-08' },
  { InventoryID: 2, SupplierID: 1, ItemName: 'Lettuce', Unit: 'kg', Quantity: 15, ReorderLevel: 25, LastUpdated: '2025-11-07' },
  { InventoryID: 3, SupplierID: 2, ItemName: 'Chicken Breast', Unit: 'kg', Quantity: 80, ReorderLevel: 30, LastUpdated: '2025-11-09' },
];

export function InventoryManagement() {
  const [suppliers, setSuppliers] = useState<Supplier[]>(mockSupplierData);
  const [inventory, setInventory] = useState<InventoryItem[]>(mockInventoryData);
  const [isSupplierDialogOpen, setIsSupplierDialogOpen] = useState(false);
  const [isInventoryDialogOpen, setIsInventoryDialogOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [editingInventory, setEditingInventory] = useState<InventoryItem | null>(null);
  const [editingQuantity, setEditingQuantity] = useState<{ id: number; value: string } | null>(null);

  const supplierColumns = [
    { key: 'SupplierID', label: 'Supplier ID (PK)', sortable: true },
    { key: 'SupplierName', label: 'Supplier Name', sortable: true },
    { key: 'ContactPerson', label: 'Contact Person', sortable: true },
    { key: 'PhoneNumber', label: 'Phone Number' },
    { key: 'Email', label: 'Email' },
    { key: 'Address', label: 'Address' },
  ];

  const inventoryColumns = [
    { key: 'InventoryID', label: 'Inventory ID (PK)', sortable: true },
    { 
      key: 'SupplierID', 
      label: 'Supplier (FK)', 
      render: (val: number) => {
        const supplier = suppliers.find(s => s.SupplierID === val);
        return supplier?.SupplierName || `Supplier #${val}`;
      }
    },
    { key: 'ItemName', label: 'Item Name', sortable: true },
    { key: 'Unit', label: 'Unit', sortable: true },
    { 
      key: 'Quantity', 
      label: 'Quantity (int)', 
      sortable: true,
      render: (val: number, row: InventoryItem) => {
        const isEditing = editingQuantity?.id === row.InventoryID;
        
        return (
          <div className="flex items-center gap-2">
            {isEditing ? (
              <div className="flex items-center gap-1">
                <Input
                  type="number"
                  value={editingQuantity.value}
                  onChange={(e) => setEditingQuantity({ id: row.InventoryID, value: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleQuantityUpdate(row.InventoryID);
                    } else if (e.key === 'Escape') {
                      setEditingQuantity(null);
                    }
                  }}
                  className="w-20 h-8"
                  autoFocus
                />
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
                  onClick={() => handleQuantityUpdate(row.InventoryID)}
                >
                  <Check className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => setEditingQuantity(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <span 
                className="cursor-pointer hover:bg-gray-100 px-2 py-1 rounded transition-colors"
                onClick={() => setEditingQuantity({ id: row.InventoryID, value: val.toString() })}
                title="Click to edit quantity"
              >
                {val}
              </span>
            )}
            {val <= row.ReorderLevel && !isEditing && (
              <Badge variant="destructive" className="flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                Low Stock
              </Badge>
            )}
          </div>
        );
      }
    },
    { key: 'ReorderLevel', label: 'Reorder Level (int)', sortable: true },
    { key: 'LastUpdated', label: 'Last Updated', sortable: true },
  ];

  const handleSupplierSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newSupplier: Supplier = {
      SupplierID: editingSupplier?.SupplierID || suppliers.length + 1,
      SupplierName: formData.get('SupplierName') as string,
      ContactPerson: formData.get('ContactPerson') as string,
      PhoneNumber: formData.get('PhoneNumber') as string,
      Email: formData.get('Email') as string,
      Address: formData.get('Address') as string,
    };

    if (editingSupplier) {
      setSuppliers(suppliers.map(s => s.SupplierID === editingSupplier.SupplierID ? newSupplier : s));
    } else {
      setSuppliers([...suppliers, newSupplier]);
    }
    setIsSupplierDialogOpen(false);
    setEditingSupplier(null);
  };

  const handleQuantityUpdate = (inventoryId: number) => {
    if (!editingQuantity) return;
    
    const newQuantity = parseInt(editingQuantity.value);
    if (isNaN(newQuantity) || newQuantity < 0) {
      setEditingQuantity(null);
      return;
    }

    setInventory(inventory.map(item => 
      item.InventoryID === inventoryId 
        ? { ...item, Quantity: newQuantity, LastUpdated: new Date().toISOString().split('T')[0] }
        : item
    ));
    setEditingQuantity(null);
  };

  const handleInventorySubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newInventory: InventoryItem = {
      InventoryID: editingInventory?.InventoryID || inventory.length + 1,
      SupplierID: parseInt(formData.get('SupplierID') as string),
      ItemName: formData.get('ItemName') as string,
      Unit: formData.get('Unit') as string,
      Quantity: parseInt(formData.get('Quantity') as string),
      ReorderLevel: parseInt(formData.get('ReorderLevel') as string),
      LastUpdated: new Date().toISOString().split('T')[0],
    };

    if (editingInventory) {
      setInventory(inventory.map(i => i.InventoryID === editingInventory.InventoryID ? newInventory : i));
    } else {
      setInventory([...inventory, newInventory]);
    }
    setIsInventoryDialogOpen(false);
    setEditingInventory(null);
  };

  const lowStockItems = inventory.filter(item => item.Quantity <= item.ReorderLevel);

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
              {lowStockItems.map(item => (
                <div key={item.InventoryID} className="text-orange-800">
                  • {item.ItemName}: {item.Quantity} {item.Unit} (Reorder at {item.ReorderLevel})
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="inventory" className="space-y-4">
        <TabsList>
          <TabsTrigger value="inventory">Inventory Items</TabsTrigger>
          <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory">
          <Card>
            <CardHeader>
              <CardTitle>Inventory Items</CardTitle>
              <CardDescription>Track stock levels and manage inventory items</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={inventory}
                columns={inventoryColumns}
                onAdd={() => {
                  setEditingInventory(null);
                  setIsInventoryDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingInventory(row);
                  setIsInventoryDialogOpen(true);
                }}
                onDelete={(row) => setInventory(inventory.filter(i => i.InventoryID !== row.InventoryID))}
                searchPlaceholder="Search inventory..."
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="suppliers">
          <Card>
            <CardHeader>
              <CardTitle>Suppliers</CardTitle>
              <CardDescription>Manage supplier information and contacts</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={suppliers}
                columns={supplierColumns}
                onAdd={() => {
                  setEditingSupplier(null);
                  setIsSupplierDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingSupplier(row);
                  setIsSupplierDialogOpen(true);
                }}
                onDelete={(row) => setSuppliers(suppliers.filter(s => s.SupplierID !== row.SupplierID))}
                searchPlaceholder="Search suppliers..."
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Supplier Dialog */}
      <Dialog open={isSupplierDialogOpen} onOpenChange={setIsSupplierDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSupplierSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="SupplierName">Supplier Name * (varchar)</Label>
                <Input id="SupplierName" name="SupplierName" defaultValue={editingSupplier?.SupplierName} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ContactPerson">Contact Person * (varchar)</Label>
                <Input id="ContactPerson" name="ContactPerson" defaultValue={editingSupplier?.ContactPerson} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="PhoneNumber">Phone Number * (varchar)</Label>
                <Input id="PhoneNumber" name="PhoneNumber" defaultValue={editingSupplier?.PhoneNumber} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Email">Email * (varchar)</Label>
                <Input id="Email" name="Email" type="email" defaultValue={editingSupplier?.Email} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Address">Address * (text)</Label>
                <Input id="Address" name="Address" defaultValue={editingSupplier?.Address} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsSupplierDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Inventory Dialog */}
      <Dialog open={isInventoryDialogOpen} onOpenChange={setIsInventoryDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingInventory ? 'Edit Inventory Item' : 'Add New Inventory Item'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleInventorySubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="SupplierID">Supplier * (FK)</Label>
                <select 
                  id="SupplierID" 
                  name="SupplierID" 
                  defaultValue={editingInventory?.SupplierID}
                  className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2"
                  required
                >
                  <option value="">Select supplier</option>
                  {suppliers.map(s => (
                    <option key={s.SupplierID} value={s.SupplierID}>
                      {s.SupplierName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ItemName">Item Name * (varchar)</Label>
                <Input id="ItemName" name="ItemName" defaultValue={editingInventory?.ItemName} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Unit">Unit * (varchar)</Label>
                <Input id="Unit" name="Unit" defaultValue={editingInventory?.Unit} placeholder="kg, liters, pieces, etc." required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Quantity">Quantity * (int)</Label>
                <Input id="Quantity" name="Quantity" type="number" defaultValue={editingInventory?.Quantity} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ReorderLevel">Reorder Level * (int)</Label>
                <Input id="ReorderLevel" name="ReorderLevel" type="number" defaultValue={editingInventory?.ReorderLevel} required />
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