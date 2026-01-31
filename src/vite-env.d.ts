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
} from './types';

interface ElectronAPI {
  platform: string;
  getMenu: () => Promise<unknown>;
  getMenuItems: () => Promise<MenuItemWithRecipes[]>;
  getIngredients: () => Promise<Ingredient[]>;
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
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};

