// Shared types used by the frontend (and aligned with electron/database API).
// Do not import from electron/database in src/ — use this file instead.

export type UserRole = 'admin' | 'staff';

export type User = {
  id: number;
  name: string;
  username: string;
  role: UserRole;
};

export type Ingredient = {
  id: number;
  name: string;
  stockQuantity: number;
  unit: string;
  reorderLevel: number;
  supplier?: string | null;
  lastUpdated?: string | null;
  category?: string | null;
};

export type InventoryLog = {
  id: number;
  ingredientId: number;
  changeAmount: number;
  reason: string;
  createdAt: string;
};

export type RecipeIngredient = {
  id: number;
  name: string;
  stockQuantity: number;
  unit: string;
  quantityNeeded: number;
};

export type MenuItemWithRecipes = {
  id: number;
  name: string;
  price: number;
  category: string;
  ingredients: RecipeIngredient[];
};

export type MenuItemInput = {
  name: string;
  category: string;
  price: number;
  recipe: { ingredientId: number; quantity: number }[];
};

export type MenuItemUpdate = {
  name?: string;
  price?: number;
};

export type OrderItemInput = {
  menuItemId: number;
  quantity: number;
  priceAtSale: number;
};

export type DashboardStats = {
  totalRevenue: number;
  todayOrders: number;
  activeMenuItems: number;
  lowStockCount: number;
};

export type SalesReportRow = {
  date: string;
  totalRevenue: number;
  totalOrders: number;
};

export type OrderSummary = {
  id: number;
  totalAmount: number;
  createdAt: string;
};

export type OrderDetailItem = {
  name: string;
  quantity: number;
  price: number;
};

/** Cart line item used by POS (e.g. useCart hook). */
export type CartItem = {
  menuItemId: number;
  name: string;
  unitPrice: number;
  quantity: number;
};

// ── Stock Receiving ──────────────────────────────────────────────────

export type Supplier = {
  id: number;
  name: string;
  contactInfo?: string | null;
};

export type DeliveryRow = {
  id: number;
  deliveryDate: string;
  supplierName: string;
  receivedBy: string;
  itemCount: number;
  totalCost: number;
  status: string;
};

export type DeliveryItemRow = {
  id: number;
  ingredientName: string;
  quantity: number;
  unitCost: number;
  subtotal: number;
};
