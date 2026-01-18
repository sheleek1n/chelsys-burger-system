import { useState } from 'react';
import { DataTable } from './DataTable';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Delivery, 
  DeliveryItem, 
  PurchaseOrder, 
  PurchaseOrderItem,
  DeliveryStatus,
  DeliveryCondition,
  PurchaseOrderStatus
} from '../types/schema';

const mockDeliveryData: Delivery[] = [
  { DeliveryID: 1, SupplierID: 1, DeliveryDate: '2025-11-08', ReceivedByStaffID: 1, Status: DeliveryStatus.Delivered, Condition: DeliveryCondition.Good, Remarks: 'All items in good condition' },
  { DeliveryID: 2, SupplierID: 2, DeliveryDate: '2025-11-09', ReceivedByStaffID: 1, Status: DeliveryStatus.InTransit, Condition: DeliveryCondition.Good, Remarks: 'Expected by noon' },
];

const mockDeliveryItemData: DeliveryItem[] = [
  { DeliveryItemID: 1, DeliveryID: 1, InventoryID: 1, QuantityDelivered: 50, UnitPrice: 2.50 },
  { DeliveryItemID: 2, DeliveryID: 1, InventoryID: 2, QuantityDelivered: 30, UnitPrice: 1.80 },
];

const mockPurchaseOrderData: PurchaseOrder[] = [
  { PurchaseOrderID: 1, SupplierID: 1, OrderDate: '2025-11-01', ExpectedDeliveryDate: '2025-11-08', Status: PurchaseOrderStatus.Received, TotalAmount: 250.00, CreatedByStaffID: 1 },
  { PurchaseOrderID: 2, SupplierID: 2, OrderDate: '2025-11-05', ExpectedDeliveryDate: '2025-11-12', Status: PurchaseOrderStatus.Approved, TotalAmount: 450.00, CreatedByStaffID: 1 },
];

const mockPOItemData: PurchaseOrderItem[] = [
  { POItemID: 1, PurchaseOrderID: 1, InventoryID: 1, Quantity: 50, UnitPrice: 2.50 },
  { POItemID: 2, PurchaseOrderID: 1, InventoryID: 2, Quantity: 30, UnitPrice: 1.80 },
];

export function DeliveryManagement() {
  const [deliveries, setDeliveries] = useState<Delivery[]>(mockDeliveryData);
  const [deliveryItems, setDeliveryItems] = useState<DeliveryItem[]>(mockDeliveryItemData);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(mockPurchaseOrderData);
  const [poItems, setPOItems] = useState<PurchaseOrderItem[]>(mockPOItemData);
  
  const [isDeliveryDialogOpen, setIsDeliveryDialogOpen] = useState(false);
  const [isDeliveryItemDialogOpen, setIsDeliveryItemDialogOpen] = useState(false);
  const [isPODialogOpen, setIsPODialogOpen] = useState(false);
  const [isPOItemDialogOpen, setIsPOItemDialogOpen] = useState(false);
  
  const [editingDelivery, setEditingDelivery] = useState<Delivery | null>(null);
  const [editingDeliveryItem, setEditingDeliveryItem] = useState<DeliveryItem | null>(null);
  const [editingPO, setEditingPO] = useState<PurchaseOrder | null>(null);
  const [editingPOItem, setEditingPOItem] = useState<PurchaseOrderItem | null>(null);

  const deliveryColumns = [
    { key: 'DeliveryID', label: 'Delivery ID (PK)', sortable: true },
    { key: 'SupplierID', label: 'Supplier ID (FK)', sortable: true },
    { key: 'DeliveryDate', label: 'Delivery Date', sortable: true },
    { key: 'ReceivedByStaffID', label: 'Received By (FK)', sortable: true },
    { 
      key: 'Status', 
      label: 'Status (enum)', 
      render: (val: DeliveryStatus) => {
        const variant = val === DeliveryStatus.Delivered ? 'default' : 
                       val === DeliveryStatus.InTransit ? 'secondary' : 'outline';
        return <Badge variant={variant}>{val}</Badge>;
      }
    },
    { 
      key: 'Condition', 
      label: 'Condition (enum)', 
      render: (val: DeliveryCondition) => {
        const variant = val === DeliveryCondition.Good ? 'default' : 'destructive';
        return <Badge variant={variant}>{val}</Badge>;
      }
    },
  ];

  const deliveryItemColumns = [
    { key: 'DeliveryItemID', label: 'Item ID (PK)', sortable: true },
    { key: 'DeliveryID', label: 'Delivery ID (FK)', sortable: true },
    { key: 'InventoryID', label: 'Inventory ID (FK)', sortable: true },
    { key: 'QuantityDelivered', label: 'Quantity (int)', sortable: true },
    { key: 'UnitPrice', label: 'Unit Price (decimal)', render: (val: number) => `₱${val.toFixed(2)}` },
    { 
      key: 'Total', 
      label: 'Total', 
      render: (_: any, row: DeliveryItem) => `₱${(row.QuantityDelivered * row.UnitPrice).toFixed(2)}`
    },
  ];

  const purchaseOrderColumns = [
    { key: 'PurchaseOrderID', label: 'PO ID (PK)', sortable: true },
    { key: 'SupplierID', label: 'Supplier ID (FK)', sortable: true },
    { key: 'OrderDate', label: 'Order Date', sortable: true },
    { key: 'ExpectedDeliveryDate', label: 'Expected Delivery', sortable: true },
    { 
      key: 'Status', 
      label: 'Status (enum)', 
      render: (val: PurchaseOrderStatus) => {
        const variant = val === PurchaseOrderStatus.Received ? 'default' : 
                       val === PurchaseOrderStatus.Approved ? 'secondary' : 'outline';
        return <Badge variant={variant}>{val}</Badge>;
      }
    },
    { key: 'TotalAmount', label: 'Total (decimal)', render: (val: number) => `₱${val.toFixed(2)}`, sortable: true },
    { key: 'CreatedByStaffID', label: 'Created By (FK)', sortable: true },
  ];

  const poItemColumns = [
    { key: 'POItemID', label: 'Item ID (PK)', sortable: true },
    { key: 'PurchaseOrderID', label: 'PO ID (FK)', sortable: true },
    { key: 'InventoryID', label: 'Inventory ID (FK)', sortable: true },
    { key: 'Quantity', label: 'Quantity (int)', sortable: true },
    { key: 'UnitPrice', label: 'Unit Price (decimal)', render: (val: number) => `₱${val.toFixed(2)}` },
    { 
      key: 'Subtotal', 
      label: 'Subtotal', 
      render: (_: any, row: PurchaseOrderItem) => `₱${(row.Quantity * row.UnitPrice).toFixed(2)}`
    },
  ];

  const handleDeliverySubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newDelivery: Delivery = {
      DeliveryID: editingDelivery?.DeliveryID || deliveries.length + 1,
      SupplierID: parseInt(formData.get('SupplierID') as string),
      DeliveryDate: formData.get('DeliveryDate') as string,
      ReceivedByStaffID: parseInt(formData.get('ReceivedByStaffID') as string),
      Status: formData.get('Status') as DeliveryStatus,
      Condition: formData.get('Condition') as DeliveryCondition,
      Remarks: formData.get('Remarks') as string,
    };

    if (editingDelivery) {
      setDeliveries(deliveries.map(d => d.DeliveryID === editingDelivery.DeliveryID ? newDelivery : d));
    } else {
      setDeliveries([...deliveries, newDelivery]);
    }
    setIsDeliveryDialogOpen(false);
    setEditingDelivery(null);
  };

  const handleDeliveryItemSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newItem: DeliveryItem = {
      DeliveryItemID: editingDeliveryItem?.DeliveryItemID || deliveryItems.length + 1,
      DeliveryID: parseInt(formData.get('DeliveryID') as string),
      InventoryID: parseInt(formData.get('InventoryID') as string),
      QuantityDelivered: parseInt(formData.get('QuantityDelivered') as string),
      UnitPrice: parseFloat(formData.get('UnitPrice') as string),
    };

    if (editingDeliveryItem) {
      setDeliveryItems(deliveryItems.map(i => i.DeliveryItemID === editingDeliveryItem.DeliveryItemID ? newItem : i));
    } else {
      setDeliveryItems([...deliveryItems, newItem]);
    }
    setIsDeliveryItemDialogOpen(false);
    setEditingDeliveryItem(null);
  };

  const handlePOSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newPO: PurchaseOrder = {
      PurchaseOrderID: editingPO?.PurchaseOrderID || purchaseOrders.length + 1,
      SupplierID: parseInt(formData.get('SupplierID') as string),
      OrderDate: formData.get('OrderDate') as string,
      ExpectedDeliveryDate: formData.get('ExpectedDeliveryDate') as string,
      Status: formData.get('Status') as PurchaseOrderStatus,
      TotalAmount: parseFloat(formData.get('TotalAmount') as string),
      CreatedByStaffID: parseInt(formData.get('CreatedByStaffID') as string),
    };

    if (editingPO) {
      setPurchaseOrders(purchaseOrders.map(p => p.PurchaseOrderID === editingPO.PurchaseOrderID ? newPO : p));
    } else {
      setPurchaseOrders([...purchaseOrders, newPO]);
    }
    setIsPODialogOpen(false);
    setEditingPO(null);
  };

  const handlePOItemSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newItem: PurchaseOrderItem = {
      POItemID: editingPOItem?.POItemID || poItems.length + 1,
      PurchaseOrderID: parseInt(formData.get('PurchaseOrderID') as string),
      InventoryID: parseInt(formData.get('InventoryID') as string),
      Quantity: parseInt(formData.get('Quantity') as string),
      UnitPrice: parseFloat(formData.get('UnitPrice') as string),
    };

    if (editingPOItem) {
      setPOItems(poItems.map(i => i.POItemID === editingPOItem.POItemID ? newItem : i));
    } else {
      setPOItems([...poItems, newItem]);
    }
    setIsPOItemDialogOpen(false);
    setEditingPOItem(null);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Delivery & Purchase Orders</h1>
        <p className="text-gray-600">Manage deliveries and purchase orders with detailed item tracking</p>
      </div>

      <Tabs defaultValue="deliveries" className="space-y-4">
        <TabsList>
          <TabsTrigger value="deliveries">Deliveries</TabsTrigger>
          <TabsTrigger value="delivery-items">Delivery Items</TabsTrigger>
          <TabsTrigger value="purchase-orders">Purchase Orders</TabsTrigger>
          <TabsTrigger value="po-items">PO Items</TabsTrigger>
        </TabsList>

        <TabsContent value="deliveries">
          <Card>
            <CardHeader>
              <CardTitle>Deliveries</CardTitle>
              <CardDescription>Track supplier deliveries and their status</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={deliveries}
                columns={deliveryColumns}
                onAdd={() => {
                  setEditingDelivery(null);
                  setIsDeliveryDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingDelivery(row);
                  setIsDeliveryDialogOpen(true);
                }}
                onDelete={(row) => setDeliveries(deliveries.filter(d => d.DeliveryID !== row.DeliveryID))}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="delivery-items">
          <Card>
            <CardHeader>
              <CardTitle>Delivery Items</CardTitle>
              <CardDescription>Individual items within each delivery</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={deliveryItems}
                columns={deliveryItemColumns}
                onAdd={() => {
                  setEditingDeliveryItem(null);
                  setIsDeliveryItemDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingDeliveryItem(row);
                  setIsDeliveryItemDialogOpen(true);
                }}
                onDelete={(row) => setDeliveryItems(deliveryItems.filter(i => i.DeliveryItemID !== row.DeliveryItemID))}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="purchase-orders">
          <Card>
            <CardHeader>
              <CardTitle>Purchase Orders</CardTitle>
              <CardDescription>Manage purchase orders to suppliers</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={purchaseOrders}
                columns={purchaseOrderColumns}
                onAdd={() => {
                  setEditingPO(null);
                  setIsPODialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingPO(row);
                  setIsPODialogOpen(true);
                }}
                onDelete={(row) => setPurchaseOrders(purchaseOrders.filter(p => p.PurchaseOrderID !== row.PurchaseOrderID))}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="po-items">
          <Card>
            <CardHeader>
              <CardTitle>Purchase Order Items</CardTitle>
              <CardDescription>Line items for each purchase order</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={poItems}
                columns={poItemColumns}
                onAdd={() => {
                  setEditingPOItem(null);
                  setIsPOItemDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingPOItem(row);
                  setIsPOItemDialogOpen(true);
                }}
                onDelete={(row) => setPOItems(poItems.filter(i => i.POItemID !== row.POItemID))}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Delivery Dialog */}
      <Dialog open={isDeliveryDialogOpen} onOpenChange={setIsDeliveryDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingDelivery ? 'Edit Delivery' : 'Add New Delivery'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleDeliverySubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="SupplierID">Supplier ID * (FK - int)</Label>
                <Input id="SupplierID" name="SupplierID" type="number" defaultValue={editingDelivery?.SupplierID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="DeliveryDate">Delivery Date * (date)</Label>
                <Input id="DeliveryDate" name="DeliveryDate" type="date" defaultValue={editingDelivery?.DeliveryDate} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ReceivedByStaffID">Received By Staff ID * (FK - int)</Label>
                <Input id="ReceivedByStaffID" name="ReceivedByStaffID" type="number" defaultValue={editingDelivery?.ReceivedByStaffID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Status">Status * (enum)</Label>
                <Select name="Status" defaultValue={editingDelivery?.Status} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(DeliveryStatus).map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Condition">Condition * (enum)</Label>
                <Select name="Condition" defaultValue={editingDelivery?.Condition} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select condition" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(DeliveryCondition).map(condition => (
                      <SelectItem key={condition} value={condition}>{condition}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Remarks">Remarks (text)</Label>
                <Textarea id="Remarks" name="Remarks" defaultValue={editingDelivery?.Remarks} rows={3} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDeliveryDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delivery Item Dialog */}
      <Dialog open={isDeliveryItemDialogOpen} onOpenChange={setIsDeliveryItemDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingDeliveryItem ? 'Edit Delivery Item' : 'Add New Delivery Item'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleDeliveryItemSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="DeliveryID">Delivery ID * (FK - int)</Label>
                <Input id="DeliveryID" name="DeliveryID" type="number" defaultValue={editingDeliveryItem?.DeliveryID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="InventoryID">Inventory ID * (FK - int)</Label>
                <Input id="InventoryID" name="InventoryID" type="number" defaultValue={editingDeliveryItem?.InventoryID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="QuantityDelivered">Quantity Delivered * (int)</Label>
                <Input id="QuantityDelivered" name="QuantityDelivered" type="number" defaultValue={editingDeliveryItem?.QuantityDelivered} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="UnitPrice">Unit Price * (decimal)</Label>
                <Input id="UnitPrice" name="UnitPrice" type="number" step="0.01" defaultValue={editingDeliveryItem?.UnitPrice} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDeliveryItemDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Purchase Order Dialog */}
      <Dialog open={isPODialogOpen} onOpenChange={setIsPODialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingPO ? 'Edit Purchase Order' : 'Add New Purchase Order'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handlePOSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="SupplierID">Supplier ID * (FK - int)</Label>
                <Input id="SupplierID" name="SupplierID" type="number" defaultValue={editingPO?.SupplierID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="OrderDate">Order Date * (date)</Label>
                <Input id="OrderDate" name="OrderDate" type="date" defaultValue={editingPO?.OrderDate} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ExpectedDeliveryDate">Expected Delivery Date * (date)</Label>
                <Input id="ExpectedDeliveryDate" name="ExpectedDeliveryDate" type="date" defaultValue={editingPO?.ExpectedDeliveryDate} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Status">Status * (enum)</Label>
                <Select name="Status" defaultValue={editingPO?.Status} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(PurchaseOrderStatus).map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="TotalAmount">Total Amount * (decimal)</Label>
                <Input id="TotalAmount" name="TotalAmount" type="number" step="0.01" defaultValue={editingPO?.TotalAmount} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="CreatedByStaffID">Created By Staff ID * (FK - int)</Label>
                <Input id="CreatedByStaffID" name="CreatedByStaffID" type="number" defaultValue={editingPO?.CreatedByStaffID} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsPODialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* PO Item Dialog */}
      <Dialog open={isPOItemDialogOpen} onOpenChange={setIsPOItemDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingPOItem ? 'Edit PO Item' : 'Add New PO Item'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handlePOItemSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="PurchaseOrderID">Purchase Order ID * (FK - int)</Label>
                <Input id="PurchaseOrderID" name="PurchaseOrderID" type="number" defaultValue={editingPOItem?.PurchaseOrderID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="InventoryID">Inventory ID * (FK - int)</Label>
                <Input id="InventoryID" name="InventoryID" type="number" defaultValue={editingPOItem?.InventoryID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Quantity">Quantity * (int)</Label>
                <Input id="Quantity" name="Quantity" type="number" defaultValue={editingPOItem?.Quantity} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="UnitPrice">Unit Price * (decimal)</Label>
                <Input id="UnitPrice" name="UnitPrice" type="number" step="0.01" defaultValue={editingPOItem?.UnitPrice} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsPOItemDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
