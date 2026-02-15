import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import {
  initDatabase,
  getMenu,
  getMenuWithRecipes,
  getAllIngredients,
  getDashboardStats,
  getSalesReport,
  getAllOrders,
  getOrderDetails,
  loginUser,
  adjustStock,
  getIngredientHistory,
  createOrderTransaction,
  addMenuItem,
  deleteMenuItem,
  updateMenuItem,
  addIngredient,
  updateIngredient,
  deleteIngredient,
  getSuppliers,
  addSupplier,
  receiveDelivery,
  getDeliveries,
  getDeliveryItems,
  closeDatabase,
  getDbPath,
  OrderItemInput,
  MenuItemInput,
  MenuItemUpdate,
  IngredientInput,
  IngredientUpdate,
  ReceiveDeliveryData,
  ReceiveDeliveryItem,
} from './database';

// Handle creating/removing shortcuts on Windows when installing/uninstalling
try {
  if (require('electron-squirrel-startup')) {
    app.quit();
  }
} catch (e) {
  // electron-squirrel-startup is optional
}

const createWindow = (): void => {
  // Create the browser window
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    show: false, // Don't show until ready
    titleBarStyle: 'default',
  });

  // Load the app
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Show window when ready to prevent visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    if (process.env.NODE_ENV === 'development') {
      mainWindow.focus();
    }
  });

  // Handle window closed
  mainWindow.on('closed', () => {
    // Dereference the window object
  });
};

// This method will be called when Electron has finished initialization
app.on('ready', () => {
  // 1. Initialize the Database when app starts
  initDatabase();

  // 2. Set up the "Waiter" (IPC Handlers)
  // These listen for calls coming from preload.ts
  ipcMain.handle('get-menu', () => {
    return getMenu();
  });

  // New IPC for menu items with their recipes
  ipcMain.handle('get-menu-items', () => {
    return getMenuWithRecipes();
  });

  ipcMain.handle('get-ingredients', () => {
    return getAllIngredients();
  });

  ipcMain.handle('add-ingredient', (_event, item: IngredientInput) => {
    return addIngredient(item);
  });

  ipcMain.handle(
    'update-ingredient',
    (_event, id: number, updates: IngredientUpdate) => {
      return updateIngredient(id, updates);
    }
  );

  ipcMain.handle('delete-ingredient', (_event, id: number) => {
    return deleteIngredient(id);
  });

  ipcMain.handle('get-dashboard-stats', () => {
    return getDashboardStats();
  });

  ipcMain.handle(
    'adjust-stock',
    (
      _event,
      payload: { id: number; amount: number; reason: string }
    ) => {
      adjustStock(payload.id, payload.amount, payload.reason);
    }
  );

  ipcMain.handle('get-ingredient-history', (_event, id: number) => {
    return getIngredientHistory(id);
  });

  ipcMain.handle('create-order', (event, items: OrderItemInput[]) => {
    return createOrderTransaction(items);
  });

  ipcMain.handle('add-menu-item', (_event, item: MenuItemInput) => {
    return addMenuItem(item);
  });

  ipcMain.handle('delete-menu-item', (_event, id: number) => {
    deleteMenuItem(id);
  });

  ipcMain.handle('update-menu-item', (_event, id: number, updates: MenuItemUpdate) => {
    updateMenuItem(id, updates);
  });

  ipcMain.handle('get-sales-report', (_event, type: 'daily' | 'weekly' | 'monthly') => {
    return getSalesReport(type);
  });

  ipcMain.handle('get-all-orders', () => getAllOrders());
  ipcMain.handle('get-order-details', (_event, orderId: number) =>
    getOrderDetails(orderId)
  );

  ipcMain.handle('login-user', (_event, username: string, password: string) =>
    loginUser(username, password)
  );

  // ── Stock Receiving ──────────────────────────────────────
  ipcMain.handle('get-suppliers', () => getSuppliers());

  ipcMain.handle('add-supplier', (_event, name: string, contactInfo?: string) =>
    addSupplier(name, contactInfo)
  );

  ipcMain.handle(
    'receive-delivery',
    (_event, data: ReceiveDeliveryData, items: ReceiveDeliveryItem[]) =>
      receiveDelivery(data, items)
  );

  ipcMain.handle('get-deliveries', () => getDeliveries());

  ipcMain.handle('get-delivery-items', (_event, deliveryId: number) =>
    getDeliveryItems(deliveryId)
  );

  // ── Database Backup & Restore ──────────────────────────────
  ipcMain.handle('backup-database', async () => {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const result = await dialog.showSaveDialog({
      title: 'Backup Database',
      defaultPath: `chelsy_backup_${dateStr}.db`,
      filters: [{ name: 'SQLite Database', extensions: ['db'] }],
    });
    if (result.canceled || !result.filePath) return { success: false };
    try {
      fs.copyFileSync(getDbPath(), result.filePath);
      return { success: true, path: result.filePath };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('restore-database', async () => {
    const result = await dialog.showOpenDialog({
      title: 'Restore Database',
      filters: [{ name: 'SQLite Database', extensions: ['db'] }],
      properties: ['openFile'],
    });
    if (result.canceled || result.filePaths.length === 0)
      return { success: false };
    try {
      const sourcePath = result.filePaths[0];
      closeDatabase();
      fs.copyFileSync(sourcePath, getDbPath());
      app.relaunch();
      app.quit();
      return { success: true };
    } catch (err: any) {
      // Re-init if restore failed so the app doesn't stay broken
      initDatabase();
      return { success: false, error: err.message };
    }
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});