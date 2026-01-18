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
  Customer, 
  Order, 
  OrderItem, 
  Payment, 
  Receipt, 
  MenuInquiry,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  InquiryStatus
} from '../types/schema';

const mockCustomerData: Customer[] = [
  { CustomerID: 1, FullName: 'David Wilson', PhoneNumber: '555-2001', Email: 'david@email.com', Address: '789 Oak St', RegistrationDate: '2025-01-15' },
  { CustomerID: 2, FullName: 'Emma Davis', PhoneNumber: '555-2002', Email: 'emma@email.com', Address: '321 Pine St', RegistrationDate: '2025-02-20' },
];

const mockOrderData: Order[] = [
  { OrderID: 1, CustomerID: 1, OrderDate: '2025-11-08', TotalAmount: 45.50, Status: OrderStatus.Delivered, ServedByStaffID: 2 },
  { OrderID: 2, CustomerID: 2, OrderDate: '2025-11-09', TotalAmount: 32.00, Status: OrderStatus.Preparing, ServedByStaffID: 2 },
];

const mockOrderItemData: OrderItem[] = [
  { OrderItemID: 1, OrderID: 1, MenuID: 1, Quantity: 2, UnitPrice: 12.99, Subtotal: 25.98 },
  { OrderItemID: 2, OrderID: 1, MenuID: 2, Quantity: 1, UnitPrice: 8.50, Subtotal: 8.50 },
];

const mockPaymentData: Payment[] = [
  { PaymentID: 1, OrderID: 1, PaymentDate: '2025-11-08', Amount: 45.50, PaymentMethod: PaymentMethod.CreditCard, Status: PaymentStatus.Completed },
];

const mockReceiptData: Receipt[] = [
  { ReceiptID: 1, PaymentID: 1, IssueDate: '2025-11-08', TaxAmount: 3.64, TotalAmount: 45.50 },
];

const mockInquiryData: MenuInquiry[] = [
  { InquiryID: 1, CustomerID: 1, MenuID: 1, InquiryText: 'Is this pizza gluten-free?', RespondedByStaffID: 1, ResponseText: 'We have gluten-free options available', InquiryDate: '2025-11-07', Status: InquiryStatus.Responded },
  { InquiryID: 2, CustomerID: 2, MenuID: 3, InquiryText: 'Does this contain nuts?', RespondedByStaffID: null, ResponseText: null, InquiryDate: '2025-11-09', Status: InquiryStatus.Open },
];

export function OrderManagement() {
  const [customers, setCustomers] = useState<Customer[]>(mockCustomerData);
  const [orders, setOrders] = useState<Order[]>(mockOrderData);
  const [orderItems, setOrderItems] = useState<OrderItem[]>(mockOrderItemData);
  const [payments, setPayments] = useState<Payment[]>(mockPaymentData);
  const [receipts, setReceipts] = useState<Receipt[]>(mockReceiptData);
  const [inquiries, setInquiries] = useState<MenuInquiry[]>(mockInquiryData);

  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false);
  const [isOrderItemDialogOpen, setIsOrderItemDialogOpen] = useState(false);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [isReceiptDialogOpen, setIsReceiptDialogOpen] = useState(false);
  const [isInquiryDialogOpen, setIsInquiryDialogOpen] = useState(false);

  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [editingOrderItem, setEditingOrderItem] = useState<OrderItem | null>(null);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [editingReceipt, setEditingReceipt] = useState<Receipt | null>(null);
  const [editingInquiry, setEditingInquiry] = useState<MenuInquiry | null>(null);

  const customerColumns = [
    { key: 'CustomerID', label: 'Customer ID (PK)', sortable: true },
    { key: 'FullName', label: 'Full Name', sortable: true },
    { key: 'PhoneNumber', label: 'Phone Number' },
    { key: 'Email', label: 'Email' },
    { key: 'Address', label: 'Address' },
    { key: 'RegistrationDate', label: 'Registration Date', sortable: true },
  ];

  const orderColumns = [
    { key: 'OrderID', label: 'Order ID (PK)', sortable: true },
    { 
      key: 'CustomerID', 
      label: 'Customer (FK)', 
      render: (val: number) => {
        const customer = customers.find(c => c.CustomerID === val);
        return customer?.FullName || `Customer #${val}`;
      }
    },
    { key: 'OrderDate', label: 'Order Date', sortable: true },
    { key: 'TotalAmount', label: 'Total (decimal)', render: (val: number) => `₱${val.toFixed(2)}`, sortable: true },
    { 
      key: 'Status', 
      label: 'Status (enum)', 
      render: (val: OrderStatus) => {
        const variant = val === OrderStatus.Delivered ? 'default' : 
                       val === OrderStatus.Cancelled ? 'destructive' : 'secondary';
        return <Badge variant={variant}>{val}</Badge>;
      }
    },
    { key: 'ServedByStaffID', label: 'Served By (FK)', sortable: true },
  ];

  const orderItemColumns = [
    { key: 'OrderItemID', label: 'Item ID (PK)', sortable: true },
    { key: 'OrderID', label: 'Order ID (FK)', sortable: true },
    { key: 'MenuID', label: 'Menu ID (FK)', sortable: true },
    { key: 'Quantity', label: 'Quantity (int)', sortable: true },
    { key: 'UnitPrice', label: 'Unit Price (decimal)', render: (val: number) => `₱${val.toFixed(2)}` },
    { key: 'Subtotal', label: 'Subtotal (decimal)', render: (val: number) => `₱${val.toFixed(2)}`, sortable: true },
  ];

  const paymentColumns = [
    { key: 'PaymentID', label: 'Payment ID (PK)', sortable: true },
    { key: 'OrderID', label: 'Order ID (FK)', sortable: true },
    { key: 'PaymentDate', label: 'Payment Date', sortable: true },
    { key: 'Amount', label: 'Amount (decimal)', render: (val: number) => `₱${val.toFixed(2)}`, sortable: true },
    { 
      key: 'PaymentMethod', 
      label: 'Method (enum)', 
      render: (val: PaymentMethod) => <Badge variant="outline">{val}</Badge>
    },
    { 
      key: 'Status', 
      label: 'Status (enum)', 
      render: (val: PaymentStatus) => {
        const variant = val === PaymentStatus.Completed ? 'default' : 
                       val === PaymentStatus.Failed ? 'destructive' : 'secondary';
        return <Badge variant={variant}>{val}</Badge>;
      }
    },
  ];

  const receiptColumns = [
    { key: 'ReceiptID', label: 'Receipt ID (PK)', sortable: true },
    { key: 'PaymentID', label: 'Payment ID (FK)', sortable: true },
    { key: 'IssueDate', label: 'Issue Date', sortable: true },
    { key: 'TaxAmount', label: 'Tax (decimal)', render: (val: number) => `₱${val.toFixed(2)}` },
    { key: 'TotalAmount', label: 'Total (decimal)', render: (val: number) => `₱${val.toFixed(2)}`, sortable: true },
  ];

  const inquiryColumns = [
    { key: 'InquiryID', label: 'Inquiry ID (PK)', sortable: true },
    { 
      key: 'CustomerID', 
      label: 'Customer (FK)', 
      render: (val: number) => {
        const customer = customers.find(c => c.CustomerID === val);
        return customer?.FullName || `Customer #${val}`;
      }
    },
    { key: 'MenuID', label: 'Menu ID (FK)', sortable: true },
    { key: 'InquiryText', label: 'Inquiry' },
    { 
      key: 'Status', 
      label: 'Status (enum)', 
      render: (val: InquiryStatus) => {
        const variant = val === InquiryStatus.Responded || val === InquiryStatus.Closed ? 'default' : 'destructive';
        return <Badge variant={variant}>{val}</Badge>;
      }
    },
    { key: 'InquiryDate', label: 'Date', sortable: true },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Order & Payment Management</h1>
        <p className="text-gray-600">Manage customers, orders, payments, receipts, and menu inquiries</p>
      </div>

      <Tabs defaultValue="orders" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="order-items">Order Items</TabsTrigger>
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="receipts">Receipts</TabsTrigger>
          <TabsTrigger value="inquiries">Inquiries</TabsTrigger>
        </TabsList>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Orders</CardTitle>
              <CardDescription>Manage customer orders and their status</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={orders}
                columns={orderColumns}
                onAdd={() => {
                  setEditingOrder(null);
                  setIsOrderDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingOrder(row);
                  setIsOrderDialogOpen(true);
                }}
                onDelete={(row) => setOrders(orders.filter(o => o.OrderID !== row.OrderID))}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="order-items">
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
              <CardDescription>Individual items within each order</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={orderItems}
                columns={orderItemColumns}
                onAdd={() => {
                  setEditingOrderItem(null);
                  setIsOrderItemDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingOrderItem(row);
                  setIsOrderItemDialogOpen(true);
                }}
                onDelete={(row) => setOrderItems(orderItems.filter(i => i.OrderItemID !== row.OrderItemID))}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="customers">
          <Card>
            <CardHeader>
              <CardTitle>Customers</CardTitle>
              <CardDescription>Manage customer information and contacts</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={customers}
                columns={customerColumns}
                onAdd={() => {
                  setEditingCustomer(null);
                  setIsCustomerDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingCustomer(row);
                  setIsCustomerDialogOpen(true);
                }}
                onDelete={(row) => setCustomers(customers.filter(c => c.CustomerID !== row.CustomerID))}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Payments</CardTitle>
              <CardDescription>Track order payments and methods</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={payments}
                columns={paymentColumns}
                onAdd={() => {
                  setEditingPayment(null);
                  setIsPaymentDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingPayment(row);
                  setIsPaymentDialogOpen(true);
                }}
                onDelete={(row) => setPayments(payments.filter(p => p.PaymentID !== row.PaymentID))}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="receipts">
          <Card>
            <CardHeader>
              <CardTitle>Receipts</CardTitle>
              <CardDescription>Manage payment receipts and tax information</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={receipts}
                columns={receiptColumns}
                onAdd={() => {
                  setEditingReceipt(null);
                  setIsReceiptDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingReceipt(row);
                  setIsReceiptDialogOpen(true);
                }}
                onDelete={(row) => setReceipts(receipts.filter(r => r.ReceiptID !== row.ReceiptID))}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inquiries">
          <Card>
            <CardHeader>
              <CardTitle>Menu Inquiries</CardTitle>
              <CardDescription>Customer questions about menu items</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={inquiries}
                columns={inquiryColumns}
                onAdd={() => {
                  setEditingInquiry(null);
                  setIsInquiryDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingInquiry(row);
                  setIsInquiryDialogOpen(true);
                }}
                onDelete={(row) => setInquiries(inquiries.filter(i => i.InquiryID !== row.InquiryID))}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Customer Dialog */}
      <Dialog open={isCustomerDialogOpen} onOpenChange={setIsCustomerDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingCustomer ? 'Edit Customer' : 'Add New Customer'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const newCustomer: Customer = {
              CustomerID: editingCustomer?.CustomerID || customers.length + 1,
              FullName: formData.get('FullName') as string,
              PhoneNumber: formData.get('PhoneNumber') as string,
              Email: formData.get('Email') as string,
              Address: formData.get('Address') as string,
              RegistrationDate: formData.get('RegistrationDate') as string,
            };
            if (editingCustomer) {
              setCustomers(customers.map(c => c.CustomerID === editingCustomer.CustomerID ? newCustomer : c));
            } else {
              setCustomers([...customers, newCustomer]);
            }
            setIsCustomerDialogOpen(false);
            setEditingCustomer(null);
          }}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="FullName">Full Name * (varchar)</Label>
                <Input id="FullName" name="FullName" defaultValue={editingCustomer?.FullName} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="PhoneNumber">Phone Number * (varchar)</Label>
                <Input id="PhoneNumber" name="PhoneNumber" defaultValue={editingCustomer?.PhoneNumber} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Email">Email * (varchar)</Label>
                <Input id="Email" name="Email" type="email" defaultValue={editingCustomer?.Email} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Address">Address * (text)</Label>
                <Input id="Address" name="Address" defaultValue={editingCustomer?.Address} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="RegistrationDate">Registration Date * (date)</Label>
                <Input id="RegistrationDate" name="RegistrationDate" type="date" defaultValue={editingCustomer?.RegistrationDate} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCustomerDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Order Dialog */}
      <Dialog open={isOrderDialogOpen} onOpenChange={setIsOrderDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingOrder ? 'Edit Order' : 'Add New Order'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const newOrder: Order = {
              OrderID: editingOrder?.OrderID || orders.length + 1,
              CustomerID: parseInt(formData.get('CustomerID') as string),
              OrderDate: formData.get('OrderDate') as string,
              TotalAmount: parseFloat(formData.get('TotalAmount') as string),
              Status: formData.get('Status') as OrderStatus,
              ServedByStaffID: parseInt(formData.get('ServedByStaffID') as string),
            };
            if (editingOrder) {
              setOrders(orders.map(o => o.OrderID === editingOrder.OrderID ? newOrder : o));
            } else {
              setOrders([...orders, newOrder]);
            }
            setIsOrderDialogOpen(false);
            setEditingOrder(null);
          }}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="CustomerID">Customer ID * (FK - int)</Label>
                <Input id="CustomerID" name="CustomerID" type="number" defaultValue={editingOrder?.CustomerID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="OrderDate">Order Date * (date)</Label>
                <Input id="OrderDate" name="OrderDate" type="date" defaultValue={editingOrder?.OrderDate} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="TotalAmount">Total Amount * (decimal)</Label>
                <Input id="TotalAmount" name="TotalAmount" type="number" step="0.01" defaultValue={editingOrder?.TotalAmount} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Status">Status * (enum)</Label>
                <Select name="Status" defaultValue={editingOrder?.Status} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(OrderStatus).map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ServedByStaffID">Served By Staff ID * (FK - int)</Label>
                <Input id="ServedByStaffID" name="ServedByStaffID" type="number" defaultValue={editingOrder?.ServedByStaffID} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOrderDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Order Item Dialog */}
      <Dialog open={isOrderItemDialogOpen} onOpenChange={setIsOrderItemDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingOrderItem ? 'Edit Order Item' : 'Add New Order Item'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const quantity = parseInt(formData.get('Quantity') as string);
            const unitPrice = parseFloat(formData.get('UnitPrice') as string);
            const newOrderItem: OrderItem = {
              OrderItemID: editingOrderItem?.OrderItemID || orderItems.length + 1,
              OrderID: parseInt(formData.get('OrderID') as string),
              MenuID: parseInt(formData.get('MenuID') as string),
              Quantity: quantity,
              UnitPrice: unitPrice,
              Subtotal: quantity * unitPrice,
            };
            if (editingOrderItem) {
              setOrderItems(orderItems.map(i => i.OrderItemID === editingOrderItem.OrderItemID ? newOrderItem : i));
            } else {
              setOrderItems([...orderItems, newOrderItem]);
            }
            setIsOrderItemDialogOpen(false);
            setEditingOrderItem(null);
          }}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="OrderID">Order ID * (FK - int)</Label>
                <Input id="OrderID" name="OrderID" type="number" defaultValue={editingOrderItem?.OrderID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="MenuID">Menu ID * (FK - int)</Label>
                <Input id="MenuID" name="MenuID" type="number" defaultValue={editingOrderItem?.MenuID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Quantity">Quantity * (int)</Label>
                <Input id="Quantity" name="Quantity" type="number" defaultValue={editingOrderItem?.Quantity} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="UnitPrice">Unit Price * (decimal)</Label>
                <Input id="UnitPrice" name="UnitPrice" type="number" step="0.01" defaultValue={editingOrderItem?.UnitPrice} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOrderItemDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingPayment ? 'Edit Payment' : 'Add New Payment'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const newPayment: Payment = {
              PaymentID: editingPayment?.PaymentID || payments.length + 1,
              OrderID: parseInt(formData.get('OrderID') as string),
              PaymentDate: formData.get('PaymentDate') as string,
              Amount: parseFloat(formData.get('Amount') as string),
              PaymentMethod: formData.get('PaymentMethod') as PaymentMethod,
              Status: formData.get('Status') as PaymentStatus,
            };
            if (editingPayment) {
              setPayments(payments.map(p => p.PaymentID === editingPayment.PaymentID ? newPayment : p));
            } else {
              setPayments([...payments, newPayment]);
            }
            setIsPaymentDialogOpen(false);
            setEditingPayment(null);
          }}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="OrderID">Order ID * (FK - int)</Label>
                <Input id="OrderID" name="OrderID" type="number" defaultValue={editingPayment?.OrderID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="PaymentDate">Payment Date * (date)</Label>
                <Input id="PaymentDate" name="PaymentDate" type="date" defaultValue={editingPayment?.PaymentDate} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Amount">Amount * (decimal)</Label>
                <Input id="Amount" name="Amount" type="number" step="0.01" defaultValue={editingPayment?.Amount} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="PaymentMethod">Payment Method * (enum)</Label>
                <Select name="PaymentMethod" defaultValue={editingPayment?.PaymentMethod} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(PaymentMethod).map(method => (
                      <SelectItem key={method} value={method}>{method}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Status">Status * (enum)</Label>
                <Select name="Status" defaultValue={editingPayment?.Status} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(PaymentStatus).map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Receipt Dialog */}
      <Dialog open={isReceiptDialogOpen} onOpenChange={setIsReceiptDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingReceipt ? 'Edit Receipt' : 'Add New Receipt'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const newReceipt: Receipt = {
              ReceiptID: editingReceipt?.ReceiptID || receipts.length + 1,
              PaymentID: parseInt(formData.get('PaymentID') as string),
              IssueDate: formData.get('IssueDate') as string,
              TaxAmount: parseFloat(formData.get('TaxAmount') as string),
              TotalAmount: parseFloat(formData.get('TotalAmount') as string),
            };
            if (editingReceipt) {
              setReceipts(receipts.map(r => r.ReceiptID === editingReceipt.ReceiptID ? newReceipt : r));
            } else {
              setReceipts([...receipts, newReceipt]);
            }
            setIsReceiptDialogOpen(false);
            setEditingReceipt(null);
          }}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="PaymentID">Payment ID * (FK - int)</Label>
                <Input id="PaymentID" name="PaymentID" type="number" defaultValue={editingReceipt?.PaymentID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="IssueDate">Issue Date * (date)</Label>
                <Input id="IssueDate" name="IssueDate" type="date" defaultValue={editingReceipt?.IssueDate} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="TaxAmount">Tax Amount * (decimal)</Label>
                <Input id="TaxAmount" name="TaxAmount" type="number" step="0.01" defaultValue={editingReceipt?.TaxAmount} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="TotalAmount">Total Amount * (decimal)</Label>
                <Input id="TotalAmount" name="TotalAmount" type="number" step="0.01" defaultValue={editingReceipt?.TotalAmount} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsReceiptDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Menu Inquiry Dialog */}
      <Dialog open={isInquiryDialogOpen} onOpenChange={setIsInquiryDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingInquiry ? 'Edit Menu Inquiry' : 'Add New Menu Inquiry'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const respondedByValue = formData.get('RespondedByStaffID') as string;
            const responseTextValue = formData.get('ResponseText') as string;
            const newInquiry: MenuInquiry = {
              InquiryID: editingInquiry?.InquiryID || inquiries.length + 1,
              CustomerID: parseInt(formData.get('CustomerID') as string),
              MenuID: parseInt(formData.get('MenuID') as string),
              InquiryText: formData.get('InquiryText') as string,
              RespondedByStaffID: respondedByValue ? parseInt(respondedByValue) : null,
              ResponseText: responseTextValue || null,
              InquiryDate: formData.get('InquiryDate') as string,
              Status: formData.get('Status') as InquiryStatus,
            };
            if (editingInquiry) {
              setInquiries(inquiries.map(i => i.InquiryID === editingInquiry.InquiryID ? newInquiry : i));
            } else {
              setInquiries([...inquiries, newInquiry]);
            }
            setIsInquiryDialogOpen(false);
            setEditingInquiry(null);
          }}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="CustomerID">Customer ID * (FK - int)</Label>
                <Input id="CustomerID" name="CustomerID" type="number" defaultValue={editingInquiry?.CustomerID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="MenuID">Menu ID * (FK - int)</Label>
                <Input id="MenuID" name="MenuID" type="number" defaultValue={editingInquiry?.MenuID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="InquiryText">Inquiry Text * (text)</Label>
                <Textarea id="InquiryText" name="InquiryText" defaultValue={editingInquiry?.InquiryText} rows={3} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="RespondedByStaffID">Responded By Staff ID (FK - int, nullable)</Label>
                <Input id="RespondedByStaffID" name="RespondedByStaffID" type="number" defaultValue={editingInquiry?.RespondedByStaffID || ''} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ResponseText">Response Text (text, nullable)</Label>
                <Textarea id="ResponseText" name="ResponseText" defaultValue={editingInquiry?.ResponseText || ''} rows={3} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="InquiryDate">Inquiry Date * (date)</Label>
                <Input id="InquiryDate" name="InquiryDate" type="date" defaultValue={editingInquiry?.InquiryDate} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Status">Status * (enum)</Label>
                <Select name="Status" defaultValue={editingInquiry?.Status} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(InquiryStatus).map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsInquiryDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
