import { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card';
import { Badge } from './ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Package,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';

import type {
  User,
  Supplier,
  Ingredient,
  DeliveryRow,
  DeliveryItemRow,
} from '../types';

/* ── Types ─────────────────────────────────────────────────────────── */

interface DeliveryManagementProps {
  currentUser: User;
}

interface NewItemRow {
  ingredientId: string; // '' = not selected
  quantity: string;
  unitCost: string;
}

const EMPTY_ITEM: NewItemRow = { ingredientId: '', quantity: '', unitCost: '' };

/* ── Component ─────────────────────────────────────────────────────── */

export function DeliveryManagement({ currentUser }: DeliveryManagementProps) {
  /* state: data */
  const [deliveries, setDeliveries] = useState<DeliveryRow[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);

  /* state: expanded rows */
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [expandedItems, setExpandedItems] = useState<DeliveryItemRow[]>([]);

  /* state: receive delivery dialog */
  const [dialogOpen, setDialogOpen] = useState(false);
  const [supplierId, setSupplierId] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [items, setItems] = useState<NewItemRow[]>([{ ...EMPTY_ITEM }]);
  const [submitting, setSubmitting] = useState(false);

  /* state: add supplier mini-dialog */
  const [supplierDialogOpen, setSupplierDialogOpen] = useState(false);
  const [newSupplierName, setNewSupplierName] = useState('');
  const [newSupplierContact, setNewSupplierContact] = useState('');

  /* ── data loading ───────────────────────────────────────────────── */

  const loadDeliveries = useCallback(async () => {
    try {
      const data = await window.electronAPI.getDeliveries();
      setDeliveries(data);
    } catch (err) {
      console.error('Failed to load deliveries:', err);
    }
  }, []);

  const loadSuppliers = useCallback(async () => {
    try {
      const data = await window.electronAPI.getSuppliers();
      setSuppliers(data);
    } catch (err) {
      console.error('Failed to load suppliers:', err);
    }
  }, []);

  const loadIngredients = useCallback(async () => {
    try {
      const data = await window.electronAPI.getIngredients();
      setIngredients(data);
    } catch (err) {
      console.error('Failed to load ingredients:', err);
    }
  }, []);

  useEffect(() => {
    loadDeliveries();
    loadSuppliers();
    loadIngredients();
  }, [loadDeliveries, loadSuppliers, loadIngredients]);

  /* ── expand / collapse row ──────────────────────────────────────── */

  const toggleExpand = async (id: number) => {
    if (expandedId === id) {
      setExpandedId(null);
      setExpandedItems([]);
      return;
    }
    try {
      const detailItems = await window.electronAPI.getDeliveryItems(id);
      setExpandedItems(detailItems);
      setExpandedId(id);
    } catch (err) {
      console.error('Failed to load delivery items:', err);
    }
  };

  /* ── item row helpers ───────────────────────────────────────────── */

  const updateItem = (index: number, field: keyof NewItemRow, value: string) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const addItemRow = () => setItems((prev) => [...prev, { ...EMPTY_ITEM }]);

  const removeItemRow = (index: number) =>
    setItems((prev) => prev.filter((_, i) => i !== index));

  const rowSubtotal = (row: NewItemRow) => {
    const qty = parseFloat(row.quantity) || 0;
    const cost = parseFloat(row.unitCost) || 0;
    return qty * cost;
  };

  const grandTotal = items.reduce((sum, row) => sum + rowSubtotal(row), 0);

  /* ── submit delivery ────────────────────────────────────────────── */

  const handleSubmit = async () => {
    if (!supplierId) {
      toast.error('Please select a supplier.');
      return;
    }

    const validItems = items.filter(
      (i) => i.ingredientId && parseFloat(i.quantity) > 0 && parseFloat(i.unitCost) > 0
    );
    if (validItems.length === 0) {
      toast.error('Please add at least one item with quantity and cost.');
      return;
    }

    setSubmitting(true);
    try {
      await window.electronAPI.receiveDelivery(
        {
          supplierId: parseInt(supplierId),
          receivedByUserId: currentUser.id,
          deliveryDate,
        },
        validItems.map((i) => ({
          ingredientId: parseInt(i.ingredientId),
          quantity: parseFloat(i.quantity),
          unitCost: parseFloat(i.unitCost),
        }))
      );

      toast.success('Delivery received! Inventory updated.');
      setDialogOpen(false);
      resetForm();
      loadDeliveries();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to receive delivery.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSupplierId('');
    setDeliveryDate(new Date().toISOString().slice(0, 10));
    setItems([{ ...EMPTY_ITEM }]);
  };

  /* ── add supplier ───────────────────────────────────────────────── */

  const handleAddSupplier = async () => {
    if (!newSupplierName.trim()) {
      toast.error('Supplier name is required.');
      return;
    }
    try {
      const added = await window.electronAPI.addSupplier(
        newSupplierName.trim(),
        newSupplierContact.trim() || undefined
      );
      setSuppliers((prev) => [...prev, added]);
      setSupplierId(String(added.id));
      setSupplierDialogOpen(false);
      setNewSupplierName('');
      setNewSupplierContact('');
      toast.success(`Supplier "${added.name}" added.`);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to add supplier.');
    }
  };

  /* ── render ─────────────────────────────────────────────────────── */

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-foreground flex items-center gap-2">
            <Truck className="h-6 w-6" /> Stock Receiving
          </h1>
          <p className="text-muted-foreground">
            Record deliveries and automatically update inventory
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Receive Delivery
        </Button>
      </div>

      {/* ── Deliveries Table ───────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" /> Delivery History
          </CardTitle>
          <CardDescription>
            Click a row to see the items in that delivery
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10" />
                  <TableHead>Date</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Received By</TableHead>
                  <TableHead className="text-center">Items</TableHead>
                  <TableHead className="text-right">Total Cost</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deliveries.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-8 text-muted-foreground"
                    >
                      No deliveries yet. Click "Receive Delivery" to record one.
                    </TableCell>
                  </TableRow>
                ) : (
                  deliveries.map((d) => (
                    <>
                      <TableRow
                        key={d.id}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => toggleExpand(d.id)}
                      >
                        <TableCell>
                          {expandedId === d.id ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </TableCell>
                        <TableCell>{d.deliveryDate}</TableCell>
                        <TableCell>{d.supplierName}</TableCell>
                        <TableCell>{d.receivedBy}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary">
                            {d.itemCount} item{d.itemCount !== 1 ? 's' : ''}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          ₱{d.totalCost.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Badge>Received</Badge>
                        </TableCell>
                      </TableRow>

                      {/* Expanded detail row */}
                      {expandedId === d.id && (
                        <TableRow key={`${d.id}-detail`}>
                          <TableCell colSpan={7} className="bg-muted/30 p-4">
                            <div className="text-sm font-semibold mb-2">
                              Delivery Items
                            </div>
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Ingredient</TableHead>
                                  <TableHead className="text-right">
                                    Qty
                                  </TableHead>
                                  <TableHead className="text-right">
                                    Unit Cost
                                  </TableHead>
                                  <TableHead className="text-right">
                                    Subtotal
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {expandedItems.map((item) => (
                                  <TableRow key={item.id}>
                                    <TableCell>
                                      {item.ingredientName}
                                    </TableCell>
                                    <TableCell className="text-right">
                                      {item.quantity}
                                    </TableCell>
                                    <TableCell className="text-right">
                                      ₱{item.unitCost.toFixed(2)}
                                    </TableCell>
                                    <TableCell className="text-right font-medium">
                                      ₱{item.subtotal.toFixed(2)}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* ── Receive Delivery Dialog ────────────────────────────────── */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Receive Delivery</DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Supplier + Date row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Supplier *</Label>
                <div className="flex gap-2">
                  <Select value={supplierId} onValueChange={setSupplierId}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSupplierDialogOpen(true)}
                    type="button"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Date *</Label>
                <Input
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                />
              </div>
            </div>

            {/* Items list */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base">Items</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addItemRow}
                  type="button"
                >
                  <Plus className="h-4 w-4 mr-1" /> Add Row
                </Button>
              </div>

              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ingredient</TableHead>
                      <TableHead className="w-28">Quantity</TableHead>
                      <TableHead className="w-28">Unit Cost</TableHead>
                      <TableHead className="w-28 text-right">
                        Subtotal
                      </TableHead>
                      <TableHead className="w-12" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((row, idx) => (
                      <TableRow key={idx}>
                        <TableCell>
                          <Select
                            value={row.ingredientId}
                            onValueChange={(v) =>
                              updateItem(idx, 'ingredientId', v)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select ingredient" />
                            </SelectTrigger>
                            <SelectContent>
                              {ingredients.map((ing) => (
                                <SelectItem
                                  key={ing.id}
                                  value={String(ing.id)}
                                >
                                  {ing.name} ({ing.unit})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min={0}
                            step="any"
                            placeholder="0"
                            value={row.quantity}
                            onChange={(e) =>
                              updateItem(idx, 'quantity', e.target.value)
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min={0}
                            step="0.01"
                            placeholder="0.00"
                            value={row.unitCost}
                            onChange={(e) =>
                              updateItem(idx, 'unitCost', e.target.value)
                            }
                          />
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          ₱{rowSubtotal(row).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {items.length > 1 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItemRow(idx)}
                              type="button"
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Grand total */}
              <div className="flex justify-end text-lg font-semibold pr-2">
                Grand Total: ₱{grandTotal.toFixed(2)}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Saving…' : 'Confirm Delivery'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Add Supplier Mini-Dialog ───────────────────────────────── */}
      <Dialog open={supplierDialogOpen} onOpenChange={setSupplierDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add New Supplier</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                value={newSupplierName}
                onChange={(e) => setNewSupplierName(e.target.value)}
                placeholder="e.g. Fresh Foods Inc."
              />
            </div>
            <div className="space-y-2">
              <Label>Contact Info</Label>
              <Input
                value={newSupplierContact}
                onChange={(e) => setNewSupplierContact(e.target.value)}
                placeholder="Phone, email, etc."
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSupplierDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleAddSupplier}>Add Supplier</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
