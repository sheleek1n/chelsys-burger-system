import { useState, useEffect, useCallback } from 'react';
import { AlertCircle, History, SlidersHorizontal } from 'lucide-react';
import { DataTable } from './DataTable';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { toast } from 'sonner';

export interface IngredientRow {
  id: number;
  name: string;
  stockQuantity: number;
  unit: string;
  reorderLevel: number;
}

const ADJUST_REASONS = ['Restock', 'Spoilage', 'Correction'] as const;

export function RawMaterialsManagement() {
  const [ingredients, setIngredients] = useState<IngredientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustIngredient, setAdjustIngredient] = useState<IngredientRow | null>(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState<string>('Restock');
  const [adjustSubmitting, setAdjustSubmitting] = useState(false);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyIngredient, setHistoryIngredient] = useState<IngredientRow | null>(null);
  const [historyLogs, setHistoryLogs] = useState<Array<{ createdAt: string; reason: string; changeAmount: number }>>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const loadIngredients = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await window.electronAPI.getIngredients();
      setIngredients(data);
    } catch (err) {
      console.error('Failed to load ingredients', err);
      setError('Failed to load ingredients.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIngredients();
  }, [loadIngredients]);

  const lowStockItems = ingredients.filter(
    (i) => i.stockQuantity <= i.reorderLevel
  );

  const openAdjust = (row: IngredientRow) => {
    setAdjustIngredient(row);
    setAdjustAmount('');
    setAdjustReason('Restock');
    setAdjustOpen(true);
  };

  const openHistory = async (row: IngredientRow) => {
    setHistoryIngredient(row);
    setHistoryOpen(true);
    setHistoryLoading(true);
    try {
      const logs = await window.electronAPI.getIngredientHistory(row.id);
      setHistoryLogs(
        logs.map((l) => ({
          createdAt: l.createdAt,
          reason: l.reason,
          changeAmount: l.changeAmount,
        }))
      );
    } catch (err) {
      console.error('Failed to load history', err);
      setHistoryLogs([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustIngredient) return;
    const amount = parseFloat(adjustAmount);
    if (Number.isNaN(amount) || amount === 0) {
      toast.error('Enter a non-zero amount (+ for restock, - for waste).');
      return;
    }
    setAdjustSubmitting(true);
    try {
      await window.electronAPI.adjustStock({
        id: adjustIngredient.id,
        amount,
        reason: adjustReason,
      });
      toast.success('Stock updated.');
      await loadIngredients();
      setAdjustOpen(false);
      setAdjustIngredient(null);
    } catch (err) {
      console.error('Adjust failed', err);
      toast.error(err instanceof Error ? err.message : 'Failed to adjust stock.');
    } finally {
      setAdjustSubmitting(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'stockQuantity', label: 'Stock', sortable: true },
    { key: 'unit', label: 'Unit', sortable: true },
    { key: 'reorderLevel', label: 'Reorder Level', sortable: true },
    {
      key: 'status',
      label: 'Status',
      render: (_: unknown, row: IngredientRow) =>
        row.stockQuantity <= row.reorderLevel ? (
          <Badge variant="destructive" className="gap-1">
            <AlertCircle className="h-3 w-3" />
            Low stock
          </Badge>
        ) : (
          <span className="text-muted-foreground text-sm">OK</span>
        ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_: unknown, row: IngredientRow) => (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => openAdjust(row)}
            className="gap-1"
          >
            <SlidersHorizontal className="h-3 w-3" />
            Adjust
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => openHistory(row)}
            className="gap-1"
          >
            <History className="h-3 w-3" />
            History
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Raw Materials Inventory</h1>
        <p className="text-muted-foreground">
          Ingredients, stock levels, adjustments, and history
        </p>
      </div>

      {lowStockItems.length > 0 && (
        <Card className="border-destructive bg-destructive/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Low Stock Alert
            </CardTitle>
            <CardDescription className="text-destructive/90">
              {lowStockItems.length} item(s) at or below reorder level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-1 text-destructive/90">
              {lowStockItems.map((i) => (
                <li key={i.id}>
                  {i.name}: {i.stockQuantity} {i.unit} (reorder at {i.reorderLevel})
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card className="border-destructive bg-destructive/10">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Raw Materials</CardTitle>
          <CardDescription>Ingredients and current stock levels</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : (
            <DataTable
              data={ingredients}
              columns={columns}
              searchPlaceholder="Search raw materials..."
              getRowClassName={(row) =>
                row.stockQuantity <= row.reorderLevel
                  ? 'bg-red-50 dark:bg-red-950/30'
                  : ''
              }
            />
          )}
        </CardContent>
      </Card>

      {/* Adjust Stock Dialog */}
      <Dialog open={adjustOpen} onOpenChange={setAdjustOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Adjust Stock</DialogTitle>
            {adjustIngredient && (
              <CardDescription>
                {adjustIngredient.name} (current: {adjustIngredient.stockQuantity}{' '}
                {adjustIngredient.unit})
              </CardDescription>
            )}
          </DialogHeader>
          <form onSubmit={handleAdjustSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="adjust-amount">Amount</Label>
                <Input
                  id="adjust-amount"
                  type="number"
                  step="any"
                  placeholder="+ for restock, - for waste"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="adjust-reason">Reason</Label>
                <Select
                  value={adjustReason}
                  onValueChange={setAdjustReason}
                >
                  <SelectTrigger id="adjust-reason">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ADJUST_REASONS.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAdjustOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={adjustSubmitting}>
                {adjustSubmitting ? 'Saving…' : 'Save'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* History Modal */}
      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Stock History</DialogTitle>
            {historyIngredient && (
              <CardDescription>
                {historyIngredient.name}
              </CardDescription>
            )}
          </DialogHeader>
          <div className="flex-1 min-h-0 overflow-auto border rounded-md">
            {historyLoading ? (
              <p className="p-4 text-muted-foreground">Loading…</p>
            ) : historyLogs.length === 0 ? (
              <p className="p-4 text-muted-foreground">No history yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead className="text-right">Change</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historyLogs.map((log, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </TableCell>
                      <TableCell>{log.reason}</TableCell>
                      <TableCell
                        className={`text-right font-mono ${
                          log.changeAmount >= 0
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {log.changeAmount >= 0 ? '+' : ''}
                        {log.changeAmount}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
