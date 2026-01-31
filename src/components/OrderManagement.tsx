import { useState, useEffect } from 'react';
import { DataTable } from './DataTable';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Eye, Printer } from 'lucide-react';
import type { OrderSummary, OrderDetailItem } from '../types';

function formatOrderDate(createdAt: string): string {
  try {
    const d = new Date(createdAt);
    return Number.isNaN(d.getTime()) ? createdAt : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return createdAt;
  }
}

function buildReceiptHtml(
  orderId: number,
  dateStr: string,
  items: OrderDetailItem[],
  totalAmount: number
): string {
  const rows = items
    .map(
      (item) =>
        `<tr>
          <td>${escapeHtml(item.name)}</td>
          <td style="text-align:center">${item.quantity}</td>
          <td style="text-align:right">₱${Number(item.price).toFixed(2)}</td>
        </tr>`
    )
    .join('');
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Receipt #${orderId}</title>
  <style>
    body { font-family: system-ui, sans-serif; padding: 24px; max-width: 320px; margin: 0 auto; }
    h1 { font-size: 1.25rem; margin: 0 0 8px 0; text-align: center; }
    .meta { text-align: center; color: #666; font-size: 0.875rem; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; border-bottom: 1px solid #ddd; padding: 6px 4px; font-size: 0.75rem; }
    td { padding: 6px 4px; font-size: 0.875rem; }
    .footer { margin-top: 16px; padding-top: 12px; border-top: 1px solid #ddd; text-align: center; }
    .total { font-weight: bold; font-size: 1rem; }
    .thanks { margin-top: 8px; font-size: 0.875rem; color: #666; }
  </style>
</head>
<body>
  <h1>Chelsy's Burger</h1>
  <div class="meta">${escapeHtml(dateStr)}</div>
  <div class="meta">Order #${orderId}</div>
  <table>
    <thead>
      <tr>
        <th>Name</th>
        <th style="text-align:center">Qty</th>
        <th style="text-align:right">Price</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="footer">
    <div class="total">Total: ₱${totalAmount.toFixed(2)}</div>
    <div class="thanks">Thank you!</div>
  </div>
</body>
</html>`;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function OrderManagement() {
  const [ordersFromDb, setOrdersFromDb] = useState<OrderSummary[]>([]);
  const [orderDetails, setOrderDetails] = useState<OrderDetailItem[]>([]);
  const [detailsOrderId, setDetailsOrderId] = useState<number | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    window.electronAPI.getAllOrders().then(setOrdersFromDb);
  }, []);

  const openOrderDetails = (orderId: number) => {
    setDetailsOrderId(orderId);
    setIsDetailsDialogOpen(true);
    setDetailsLoading(true);
    window.electronAPI
      .getOrderDetails(orderId)
      .then(setOrderDetails)
      .finally(() => setDetailsLoading(false));
  };

  const orderSummaryColumns = [
    { key: 'id', label: 'Order ID', sortable: true },
    {
      key: 'createdAt',
      label: 'Date',
      sortable: true,
      render: (val: string) => formatOrderDate(val),
    },
    {
      key: 'totalAmount',
      label: 'Total Amount',
      sortable: true,
      render: (val: number) => `₱${Number(val).toFixed(2)}`,
    },
    {
      key: 'action',
      label: 'Action',
      render: (_val: unknown, row: OrderSummary) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => openOrderDetails(row.id)}
        >
          <Eye className="h-4 w-4 mr-1" />
          View Details
        </Button>
      ),
    },
  ];

  const grandTotal = orderDetails.reduce((sum, i) => sum + i.quantity * i.price, 0);
  const orderForReceipt = detailsOrderId != null ? ordersFromDb.find((o) => o.id === detailsOrderId) : null;
  const receiptDateStr = orderForReceipt ? formatOrderDate(orderForReceipt.createdAt) : '';

  const handlePrintReceipt = () => {
    if (detailsOrderId == null || orderDetails.length === 0) return;
    const html = buildReceiptHtml(detailsOrderId, receiptDateStr, orderDetails, grandTotal);
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (!printWindow) {
      alert('Please allow pop-ups to print the receipt.');
      return;
    }
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();

    const doPrint = () => {
      printWindow.print();
      printWindow.onafterprint = () => printWindow.close();
    };
    if (printWindow.document.readyState === 'complete') {
      doPrint();
    } else {
      printWindow.addEventListener('load', doPrint);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Orders & Payments</h1>
        <p className="text-gray-600">View transaction history and print receipts</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
          <CardDescription>Transaction history — click View Details to see items or print a receipt</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            data={ordersFromDb}
            columns={orderSummaryColumns}
            searchPlaceholder="Search by order ID or date..."
          />
        </CardContent>
      </Card>

      {/* Order Details Modal */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              Order #{detailsOrderId ?? '—'} Details
            </DialogTitle>
            <DialogDescription>Items in this order</DialogDescription>
          </DialogHeader>
          {detailsLoading ? (
            <div className="py-6 text-center text-muted-foreground">Loading…</div>
          ) : (
            <div className="space-y-4">
              <ul className="space-y-2">
                {orderDetails.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex justify-between text-sm border-b border-border pb-2 last:border-0"
                  >
                    <span>
                      {item.quantity}x {item.name} @ ₱{Number(item.price).toFixed(2)}
                    </span>
                    <span className="font-medium">
                      ₱{(item.quantity * item.price).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
              {orderDetails.length > 0 && (
                <div className="flex justify-between font-semibold text-base pt-2 border-t">
                  <span>Grand Total</span>
                  <span>₱{grandTotal.toFixed(2)}</span>
                </div>
              )}
              {!detailsLoading && orderDetails.length === 0 && (
                <p className="text-muted-foreground text-sm py-2">No items in this order.</p>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
              Close
            </Button>
            <Button
              onClick={handlePrintReceipt}
              disabled={detailsLoading || orderDetails.length === 0}
            >
              <Printer className="h-4 w-4 mr-2" />
              Print Receipt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
