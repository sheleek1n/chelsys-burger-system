/// <reference types="vite/client" />

import type {
  MenuItemWithRecipes,
  OrderItemInput,
  Ingredient,
  InventoryLog,
  DashboardStats,
  MenuItemInput,
  MenuItemUpdate,
  SalesReportRow,
  OrderSummary,
  OrderDetailItem,
  User,
  Supplier,
  DeliveryRow,
  DeliveryItemRow,
} from './types';

interface ElectronAPI {
  platform: string;
  getMenu: () => Promise<unknown>;
  getMenuItems: () => Promise<MenuItemWithRecipes[]>;
  getIngredients: () => Promise<Ingredient[]>;
  addIngredient: (item: {
    name: string;
    stockQuantity: number;
    unit: string;
    reorderLevel: number;
    supplier?: string | null;
    lastUpdated?: string | null;
    category?: string | null;
  }) => Promise<Ingredient>;
  updateIngredient: (
    id: number,
    updates: Partial<{
      name: string;
      stockQuantity: number;
      unit: string;
      reorderLevel: number;
      supplier?: string | null;
      lastUpdated?: string | null;
      category?: string | null;
    }>
  ) => Promise<void>;
  deleteIngredient: (id: number) => Promise<void>;
  getDashboardStats: () => Promise<DashboardStats>;
  getSalesReport: (type: 'daily' | 'weekly' | 'monthly') => Promise<SalesReportRow[]>;
  getAllOrders: () => Promise<OrderSummary[]>;
  getOrderDetails: (orderId: number) => Promise<OrderDetailItem[]>;
  loginUser: (username: string, password: string) => Promise<User | null>;
  adjustStock: (payload: {
    id: number;
    amount: number;
    reason: string;
  }) => Promise<void>;
  getIngredientHistory: (id: number) => Promise<InventoryLog[]>;
  createOrder: (items: OrderItemInput[]) => Promise<{
    orderId: number;
    total: number;
  }>;
  addMenuItem: (item: MenuItemInput) => Promise<number>;
  deleteMenuItem: (id: number) => Promise<void>;
  updateMenuItem: (id: number, updates: MenuItemUpdate) => Promise<void>;

  // Stock Receiving
  getSuppliers: () => Promise<Supplier[]>;
  addSupplier: (name: string, contactInfo?: string) => Promise<Supplier>;
  receiveDelivery: (
    data: { supplierId: number; receivedByUserId: number; deliveryDate: string },
    items: { ingredientId: number; quantity: number; unitCost: number }[]
  ) => Promise<{ deliveryId: number }>;
  getDeliveries: () => Promise<DeliveryRow[]>;
  getDeliveryItems: (deliveryId: number) => Promise<DeliveryItemRow[]>;

  // Database Management
  backupDatabase: () => Promise<{ success: boolean; path?: string; error?: string }>;
  restoreDatabase: () => Promise<{ success: boolean; error?: string }>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export { };
