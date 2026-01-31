import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,

  getMenu: () => ipcRenderer.invoke('get-menu'),
  getMenuItems: () => ipcRenderer.invoke('get-menu-items'),
  getIngredients: () => ipcRenderer.invoke('get-ingredients'),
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
});