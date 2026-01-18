import { useState } from 'react';
import { DataTable } from './DataTable';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Menu, Pricing } from '../types/schema';

const mockMenuData: Menu[] = [
  { MenuID: 1, ItemName: 'Margherita Pizza', Category: 'Main Course', Description: 'Classic Italian pizza', BasePrice: 12.99, Availability: true, LastUpdated: '2025-11-05' },
  { MenuID: 2, ItemName: 'Caesar Salad', Category: 'Appetizer', Description: 'Fresh romaine lettuce', BasePrice: 8.50, Availability: true, LastUpdated: '2025-11-03' },
  { MenuID: 3, ItemName: 'Tiramisu', Category: 'Dessert', Description: 'Italian coffee dessert', BasePrice: 6.99, Availability: false, LastUpdated: '2025-11-01' },
];

const mockPricingData: Pricing[] = [
  { PricingID: 1, MenuID: 1, EffectiveDate: '2025-11-01', Price: 12.99, DiscountPercent: 0, Region: 'Downtown', IsCurrent: true },
  { PricingID: 2, MenuID: 1, EffectiveDate: '2025-10-01', Price: 11.99, DiscountPercent: 10, Region: 'Suburbs', IsCurrent: true },
  { PricingID: 3, MenuID: 2, EffectiveDate: '2025-11-01', Price: 8.50, DiscountPercent: 0, Region: 'Downtown', IsCurrent: true },
];

export function MenuManagement() {
  const [menuItems, setMenuItems] = useState<Menu[]>(mockMenuData);
  const [pricingData, setPricingData] = useState<Pricing[]>(mockPricingData);
  const [isMenuDialogOpen, setIsMenuDialogOpen] = useState(false);
  const [isPricingDialogOpen, setIsPricingDialogOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);
  const [editingPricing, setEditingPricing] = useState<Pricing | null>(null);

  const menuColumns = [
    { key: 'MenuID', label: 'Menu ID', sortable: true },
    { key: 'ItemName', label: 'Item Name', sortable: true },
    { key: 'Category', label: 'Category', sortable: true },
    { key: 'BasePrice', label: 'Base Price', sortable: true, render: (val: number) => `₱${val.toFixed(2)}` },
    { 
      key: 'Availability', 
      label: 'Availability', 
      render: (val: boolean) => (
        <Badge variant={val ? 'default' : 'secondary'}>
          {val ? 'Available' : 'Unavailable'}
        </Badge>
      )
    },
    { key: 'LastUpdated', label: 'Last Updated', sortable: true },
  ];

  const pricingColumns = [
    { key: 'PricingID', label: 'Pricing ID', sortable: true },
    { 
      key: 'MenuID', 
      label: 'Menu Item', 
      render: (val: number) => {
        const item = menuItems.find(m => m.MenuID === val);
        return item?.ItemName || `Menu #${val}`;
      }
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
      )
    },
  ];

  const handleMenuSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newMenu: Menu = {
      MenuID: editingMenu?.MenuID || menuItems.length + 1,
      ItemName: formData.get('ItemName') as string,
      Category: formData.get('Category') as string,
      Description: formData.get('Description') as string,
      BasePrice: parseFloat(formData.get('BasePrice') as string),
      Availability: formData.get('Availability') === 'on',
      LastUpdated: new Date().toISOString().split('T')[0],
    };

    if (editingMenu) {
      setMenuItems(menuItems.map(m => m.MenuID === editingMenu.MenuID ? newMenu : m));
    } else {
      setMenuItems([...menuItems, newMenu]);
    }
    setIsMenuDialogOpen(false);
    setEditingMenu(null);
  };

  const handlePricingSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newPricing: Pricing = {
      PricingID: editingPricing?.PricingID || pricingData.length + 1,
      MenuID: parseInt(formData.get('MenuID') as string),
      EffectiveDate: formData.get('EffectiveDate') as string,
      Price: parseFloat(formData.get('Price') as string),
      DiscountPercent: parseFloat(formData.get('DiscountPercent') as string),
      Region: formData.get('Region') as string,
      IsCurrent: formData.get('IsCurrent') === 'on',
    };

    if (editingPricing) {
      setPricingData(pricingData.map(p => p.PricingID === editingPricing.PricingID ? newPricing : p));
    } else {
      setPricingData([...pricingData, newPricing]);
    }
    setIsPricingDialogOpen(false);
    setEditingPricing(null);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Menu & Pricing Management</h1>
        <p className="text-gray-600">Manage menu items and their pricing across different regions</p>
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
              <CardDescription>Manage restaurant menu items, categories, and availability</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={menuItems}
                columns={menuColumns}
                onAdd={() => {
                  setEditingMenu(null);
                  setIsMenuDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingMenu(row);
                  setIsMenuDialogOpen(true);
                }}
                onDelete={(row) => setMenuItems(menuItems.filter(m => m.MenuID !== row.MenuID))}
                searchPlaceholder="Search menu items..."
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pricing">
          <Card>
            <CardHeader>
              <CardTitle>Pricing Management</CardTitle>
              <CardDescription>Configure regional pricing, discounts, and effective dates</CardDescription>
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
                onDelete={(row) => setPricingData(pricingData.filter(p => p.PricingID !== row.PricingID))}
                searchPlaceholder="Search pricing..."
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Menu Dialog */}
      <Dialog open={isMenuDialogOpen} onOpenChange={setIsMenuDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingMenu ? 'Edit Menu Item' : 'Add New Menu Item'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleMenuSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="ItemName">Item Name *</Label>
                <Input id="ItemName" name="ItemName" defaultValue={editingMenu?.ItemName} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Category">Category *</Label>
                <Select name="Category" defaultValue={editingMenu?.Category} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Appetizer">Appetizer</SelectItem>
                    <SelectItem value="Main Course">Main Course</SelectItem>
                    <SelectItem value="Dessert">Dessert</SelectItem>
                    <SelectItem value="Beverage">Beverage</SelectItem>
                    <SelectItem value="Side Dish">Side Dish</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Description">Description</Label>
                <Textarea id="Description" name="Description" defaultValue={editingMenu?.Description} rows={3} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="BasePrice">Base Price * (decimal)</Label>
                <Input 
                  id="BasePrice" 
                  name="BasePrice" 
                  type="number" 
                  step="0.01" 
                  defaultValue={editingMenu?.BasePrice} 
                  required 
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch id="Availability" name="Availability" defaultChecked={editingMenu?.Availability ?? true} />
                <Label htmlFor="Availability">Available (boolean)</Label>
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

      {/* Pricing Dialog */}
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
                    {menuItems.map(item => (
                      <SelectItem key={item.MenuID} value={item.MenuID.toString()}>
                        {item.ItemName} (ID: {item.MenuID})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="EffectiveDate">Effective Date * (date)</Label>
                <Input 
                  id="EffectiveDate" 
                  name="EffectiveDate" 
                  type="date" 
                  defaultValue={editingPricing?.EffectiveDate} 
                  required 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Price">Price * (decimal)</Label>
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
                <Label htmlFor="DiscountPercent">Discount Percent (decimal)</Label>
                <Input 
                  id="DiscountPercent" 
                  name="DiscountPercent" 
                  type="number" 
                  step="0.01" 
                  defaultValue={editingPricing?.DiscountPercent ?? 0} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Region">Region * (varchar)</Label>
                <Input id="Region" name="Region" defaultValue={editingPricing?.Region} required />
              </div>
              <div className="flex items-center gap-2">
                <Switch id="IsCurrent" name="IsCurrent" defaultChecked={editingPricing?.IsCurrent ?? true} />
                <Label htmlFor="IsCurrent">Is Current (boolean)</Label>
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
