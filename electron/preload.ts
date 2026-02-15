import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,

  getMenu: () => ipcRenderer.invoke('get-menu'),
  getMenuItems: () => ipcRenderer.invoke('get-menu-items'),
  getIngredients: () => ipcRenderer.invoke('get-ingredients'),
  addIngredient: (item: unknown) => ipcRenderer.invoke('add-ingredient', item),
  updateIngredient: (id: number, updates: unknown) =>
    ipcRenderer.invoke('update-ingredient', id, updates),
  deleteIngredient: (id: number) =>
    ipcRenderer.invoke('delete-ingredient', id),
  getDashboardStats: () => ipcRenderer.invoke('get-dashboard-stats'),
  adjustStock: (payload: { id: number; amount: number; reason: string }) =>
    ipcRenderer.invoke('adjust-stock', payload),
  getIngredientHistory: (id: number) =>
    ipcRenderer.invoke('get-ingredient-history', id),

  createOrder: (items: unknown) => ipcRenderer.invoke('create-order', items),

  addMenuItem: (item: unknown) => ipcRenderer.invoke('add-menu-item', item),
  deleteMenuItem: (id: number) => ipcRenderer.invoke('delete-menu-item', id),
  updateMenuItem: (id: number, updates: unknown) =>
    ipcRenderer.invoke('update-menu-item', id, updates),

  getSalesReport: (type: 'daily' | 'weekly' | 'monthly') =>
    ipcRenderer.invoke('get-sales-report', type),

  getAllOrders: () => ipcRenderer.invoke('get-all-orders'),
  getOrderDetails: (orderId: number) =>
    ipcRenderer.invoke('get-order-details', orderId),

  loginUser: (username: string, password: string) =>
    ipcRenderer.invoke('login-user', username, password),

  // Stock Receiving
  getSuppliers: () => ipcRenderer.invoke('get-suppliers'),
  addSupplier: (name: string, contactInfo?: string) =>
    ipcRenderer.invoke('add-supplier', name, contactInfo),
  receiveDelivery: (data: unknown, items: unknown) =>
    ipcRenderer.invoke('receive-delivery', data, items),
  getDeliveries: () => ipcRenderer.invoke('get-deliveries'),
  getDeliveryItems: (deliveryId: number) =>
    ipcRenderer.invoke('get-delivery-items', deliveryId),

  // Database Management
  backupDatabase: () => ipcRenderer.invoke('backup-database'),
  restoreDatabase: () => ipcRenderer.invoke('restore-database'),
});