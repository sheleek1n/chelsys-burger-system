// Enums matching SQL schema
export enum StaffRole {
  Manager = 'Manager',
  Cashier = 'Cashier',
  KitchenStaff = 'KitchenStaff',
  InventoryManager = 'InventoryManager',
  Owner = 'Owner'
}

export enum StaffStatus {
  Active = 'Active',
  Inactive = 'Inactive',
  OnLeave = 'OnLeave'
}

export enum ShiftType {
  Morning = 'Morning',
  Afternoon = 'Afternoon',
  Evening = 'Evening'
}

export enum ComplaintStatus {
  Open = 'Open',
  InProgress = 'InProgress',
  Resolved = 'Resolved',
  Closed = 'Closed'
}

export enum OrderStatus {
  Pending = 'Pending',
  Confirmed = 'Confirmed',
  Preparing = 'Preparing',
  Ready = 'Ready',
  Delivered = 'Delivered',
  Cancelled = 'Cancelled'
}

export enum PaymentMethod {
  Cash = 'Cash',
  CreditCard = 'CreditCard',
  DebitCard = 'DebitCard',
  MobilePayment = 'MobilePayment'
}

export enum PaymentStatus {
  Pending = 'Pending',
  Completed = 'Completed',
  Failed = 'Failed',
  Refunded = 'Refunded'
}

export enum DeliveryStatus {
  Pending = 'Pending',
  InTransit = 'InTransit',
  Delivered = 'Delivered',
  Cancelled = 'Cancelled'
}

export enum DeliveryCondition {
  Good = 'Good',
  Damaged = 'Damaged',
  Partial = 'Partial'
}

export enum PurchaseOrderStatus {
  Draft = 'Draft',
  Submitted = 'Submitted',
  Approved = 'Approved',
  Received = 'Received',
  Cancelled = 'Cancelled'
}

export enum ReportType {
  Daily = 'Daily',
  Weekly = 'Weekly',
  Monthly = 'Monthly',
  Quarterly = 'Quarterly',
  Annual = 'Annual'
}

export enum InquiryStatus {
  Open = 'Open',
  Responded = 'Responded',
  Closed = 'Closed'
}

// Type definitions matching SQL schema
export interface Menu {
  MenuID: number;
  ItemName: string;
  Category: string;
  Description: string;
  BasePrice: number;
  Availability: boolean;
  LastUpdated: string;
}

export interface Pricing {
  PricingID: number;
  MenuID: number;
  EffectiveDate: string;
  Price: number;
  DiscountPercent: number;
  Region: string;
  IsCurrent: boolean;
}

export interface Staff {
  StaffID: number;
  FullName: string;
  Role: StaffRole;
  Email: string;
  PhoneNumber: string;
  Username: string;
  Password: string;
  HireDate: string;
  Status: StaffStatus;
}

export interface StaffTraining {
  TrainingID: number;
  StaffID: number;
  TrainingTitle: string;
  TrainerName: string;
  TrainingDate: string;
  Remarks: string;
}

export interface Schedule {
  ScheduleID: number;
  StaffID: number;
  ShiftDate: string;
  StartTime: string;
  EndTime: string;
  ShiftType: ShiftType;
}

export interface Supplier {
  SupplierID: number;
  SupplierName: string;
  ContactPerson: string;
  PhoneNumber: string;
  Email: string;
  Address: string;
}

export interface InventoryItem {
  InventoryID: number;
  SupplierID: number;
  ItemName: string;
  Unit: string;
  Quantity: number;
  ReorderLevel: number;
  LastUpdated: string;
}

export interface Delivery {
  DeliveryID: number;
  SupplierID: number;
  DeliveryDate: string;
  ReceivedByStaffID: number;
  Status: DeliveryStatus;
  Condition: DeliveryCondition;
  Remarks: string;
}

export interface DeliveryItem {
  DeliveryItemID: number;
  DeliveryID: number;
  InventoryID: number;
  QuantityDelivered: number;
  UnitPrice: number;
}

export interface PurchaseOrder {
  PurchaseOrderID: number;
  SupplierID: number;
  OrderDate: string;
  ExpectedDeliveryDate: string;
  Status: PurchaseOrderStatus;
  TotalAmount: number;
  CreatedByStaffID: number;
}

export interface PurchaseOrderItem {
  POItemID: number;
  PurchaseOrderID: number;
  InventoryID: number;
  Quantity: number;
  UnitPrice: number;
}

export interface Complaint {
  ComplaintID: number;
  CustomerName: string;
  Description: string;
  ReceivedByStaffID: number;
  Status: ComplaintStatus;
  DateReceived: string;
}

export interface Customer {
  CustomerID: number;
  FullName: string;
  PhoneNumber: string;
  Email: string;
  Address: string;
  RegistrationDate: string;
}

export interface Order {
  OrderID: number;
  CustomerID: number;
  OrderDate: string;
  TotalAmount: number;
  Status: OrderStatus;
  ServedByStaffID: number;
}

export interface OrderItem {
  OrderItemID: number;
  OrderID: number;
  MenuID: number;
  Quantity: number;
  UnitPrice: number;
  Subtotal: number;
}

export interface Payment {
  PaymentID: number;
  OrderID: number;
  PaymentDate: string;
  Amount: number;
  PaymentMethod: PaymentMethod;
  Status: PaymentStatus;
}

export interface Receipt {
  ReceiptID: number;
  PaymentID: number;
  IssueDate: string;
  TaxAmount: number;
  TotalAmount: number;
}

export interface MenuInquiry {
  InquiryID: number;
  CustomerID: number;
  MenuID: number;
  InquiryText: string;
  RespondedByStaffID: number | null;
  ResponseText: string | null;
  InquiryDate: string;
  Status: InquiryStatus;
}

export interface RawMaterial {
  MaterialID: number;
  MaterialName: string;
  Unit: string;
  Quantity: number;
  ReorderLevel: number;
  LastUpdated: string;
}

export interface FinancialReport {
  ReportID: number;
  ReportType: ReportType;
  GeneratedByStaffID: number;
  StartDate: string;
  EndDate: string;
  TotalRevenue: number;
  TotalExpenses: number;
  NetProfit: number;
  GeneratedDate: string;
}
