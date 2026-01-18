import { useState } from 'react';
import { DataTable } from './DataTable';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { AlertCircle, Check, X } from 'lucide-react';
import { RawMaterial } from '../types/schema';

const mockRawMaterialData: RawMaterial[] = [
  { MaterialID: 1, MaterialName: 'Flour', Unit: 'kg', Quantity: 150, ReorderLevel: 50, LastUpdated: '2025-11-08' },
  { MaterialID: 2, MaterialName: 'Sugar', Unit: 'kg', Quantity: 40, ReorderLevel: 50, LastUpdated: '2025-11-07' },
  { MaterialID: 3, MaterialName: 'Olive Oil', Unit: 'liters', Quantity: 80, ReorderLevel: 30, LastUpdated: '2025-11-09' },
  { MaterialID: 4, MaterialName: 'Salt', Unit: 'kg', Quantity: 25, ReorderLevel: 20, LastUpdated: '2025-11-06' },
];

export function RawMaterialsManagement() {
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>(mockRawMaterialData);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<RawMaterial | null>(null);
  const [editingQuantity, setEditingQuantity] = useState<{ id: number; value: string } | null>(null);

  const columns = [
    { key: 'MaterialID', label: 'Material ID (PK)', sortable: true },
    { key: 'MaterialName', label: 'Material Name', sortable: true },
    { key: 'Unit', label: 'Unit', sortable: true },
    { 
      key: 'Quantity', 
      label: 'Quantity (int)', 
      sortable: true,
      render: (val: number, row: RawMaterial) => {
        const isEditing = editingQuantity?.id === row.MaterialID;
        
        return (
          <div className="flex items-center gap-2">
            {isEditing ? (
              <div className="flex items-center gap-1">
                <Input
                  type="number"
                  value={editingQuantity.value}
                  onChange={(e) => setEditingQuantity({ id: row.MaterialID, value: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleQuantityUpdate(row.MaterialID);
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
                  onClick={() => handleQuantityUpdate(row.MaterialID)}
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
                onClick={() => setEditingQuantity({ id: row.MaterialID, value: val.toString() })}
                title="Click to edit quantity"
              >
                {val}
              </span>
            )}
            {val <= row.ReorderLevel && !isEditing && (
              <Badge variant="destructive" className="flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                Low
              </Badge>
            )}
          </div>
        );
      }
    },
    { key: 'ReorderLevel', label: 'Reorder Level (int)', sortable: true },
    { key: 'LastUpdated', label: 'Last Updated', sortable: true },
  ];

  const handleQuantityUpdate = (materialId: number) => {
    if (!editingQuantity) return;
    
    const newQuantity = parseInt(editingQuantity.value);
    if (isNaN(newQuantity) || newQuantity < 0) {
      setEditingQuantity(null);
      return;
    }

    setRawMaterials(rawMaterials.map(material => 
      material.MaterialID === materialId 
        ? { ...material, Quantity: newQuantity, LastUpdated: new Date().toISOString().split('T')[0] }
        : material
    ));
    setEditingQuantity(null);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newMaterial: RawMaterial = {
      MaterialID: editingMaterial?.MaterialID || rawMaterials.length + 1,
      MaterialName: formData.get('MaterialName') as string,
      Unit: formData.get('Unit') as string,
      Quantity: parseInt(formData.get('Quantity') as string),
      ReorderLevel: parseInt(formData.get('ReorderLevel') as string),
      LastUpdated: new Date().toISOString().split('T')[0],
    };

    if (editingMaterial) {
      setRawMaterials(rawMaterials.map(m => m.MaterialID === editingMaterial.MaterialID ? newMaterial : m));
    } else {
      setRawMaterials([...rawMaterials, newMaterial]);
    }
    setIsDialogOpen(false);
    setEditingMaterial(null);
  };

  const lowStockMaterials = rawMaterials.filter(m => m.Quantity <= m.ReorderLevel);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Raw Materials Inventory</h1>
        <p className="text-gray-600">Manage raw materials stock with reorder level tracking</p>
      </div>

      {lowStockMaterials.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <AlertCircle className="h-5 w-5" />
              Low Stock Alert
            </CardTitle>
            <CardDescription className="text-orange-700">
              {lowStockMaterials.length} raw material(s) at or below reorder level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {lowStockMaterials.map(material => (
                <div key={material.MaterialID} className="text-orange-800">
                  • {material.MaterialName}: {material.Quantity} {material.Unit} (Reorder at {material.ReorderLevel})
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Raw Materials</CardTitle>
          <CardDescription>Track raw material inventory levels and reorder points</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            data={rawMaterials}
            columns={columns}
            onAdd={() => {
              setEditingMaterial(null);
              setIsDialogOpen(true);
            }}
            onEdit={(row) => {
              setEditingMaterial(row);
              setIsDialogOpen(true);
            }}
            onDelete={(row) => setRawMaterials(rawMaterials.filter(m => m.MaterialID !== row.MaterialID))}
            searchPlaceholder="Search raw materials..."
          />
        </CardContent>
      </Card>

      {/* Raw Material Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingMaterial ? 'Edit Raw Material' : 'Add New Raw Material'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="MaterialName">Material Name * (varchar)</Label>
                <Input id="MaterialName" name="MaterialName" defaultValue={editingMaterial?.MaterialName} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Unit">Unit * (varchar)</Label>
                <Input id="Unit" name="Unit" defaultValue={editingMaterial?.Unit} placeholder="kg, liters, pieces, etc." required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Quantity">Quantity * (int)</Label>
                <Input id="Quantity" name="Quantity" type="number" defaultValue={editingMaterial?.Quantity} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ReorderLevel">Reorder Level * (int)</Label>
                <Input id="ReorderLevel" name="ReorderLevel" type="number" defaultValue={editingMaterial?.ReorderLevel} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}