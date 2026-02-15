import path from 'path';
import { app } from 'electron';
import Database from 'better-sqlite3';

let db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

export function getDbPath(): string {
  const userDataPath = app.getPath('userData');
  return path.join(userDataPath, 'chelsys-burger.db');
}

export function initDatabase(): void {
  const userDataPath = app.getPath('userData');
  const dbPath = path.join(userDataPath, 'chelsys-burger.db');

  db = new Database(dbPath);
  const database = getDb();

  // Improve durability for a local-first desktop app
  database.pragma('journal_mode = WAL');

  // Core tables for the recipe system + order tracking
  database.exec(`
    CREATE TABLE IF NOT EXISTS ingredients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      stock_quantity REAL NOT NULL DEFAULT 0,
      unit TEXT NOT NULL,
      reorder_level INTEGER NOT NULL DEFAULT 20,
      supplier TEXT,
      last_updated TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS inventory_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ingredient_id INTEGER NOT NULL,
      change_amount REAL NOT NULL,
      reason TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      category TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS product_recipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      menu_item_id INTEGER NOT NULL,
      ingredient_id INTEGER NOT NULL,
      quantity_needed REAL NOT NULL,
      FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE,
      FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE,
      UNIQUE (menu_item_id, ingredient_id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      total REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      menu_item_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price_at_sale REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'staff'))
    );

    CREATE TABLE IF NOT EXISTS suppliers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      contact_info TEXT
    );

    CREATE TABLE IF NOT EXISTS deliveries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      supplier_id INTEGER NOT NULL,
      received_by_user_id INTEGER NOT NULL,
      total_cost REAL NOT NULL DEFAULT 0,
      delivery_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
      FOREIGN KEY (received_by_user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS delivery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      delivery_id INTEGER NOT NULL,
      ingredient_id INTEGER NOT NULL,
      quantity REAL NOT NULL,
      unit_cost REAL NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY (delivery_id) REFERENCES deliveries(id) ON DELETE CASCADE,
      FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
    );
  `);

  // Migration: add reorder_level to ingredients if missing (existing DBs)
  const reorderCol = database
    .prepare("SELECT name FROM pragma_table_info('ingredients') WHERE name = 'reorder_level'")
    .get();
  if (!reorderCol) {
    database.exec(
      'ALTER TABLE ingredients ADD COLUMN reorder_level INTEGER NOT NULL DEFAULT 20'
    );
  }

  // Migration: add supplier column if missing
  const supplierCol = database
    .prepare("SELECT name FROM pragma_table_info('ingredients') WHERE name = 'supplier'")
    .get();
  if (!supplierCol) {
    database.exec('ALTER TABLE ingredients ADD COLUMN supplier TEXT');
  }

  // Migration: add last_updated column if missing
  const lastUpdatedCol = database
    .prepare("SELECT name FROM pragma_table_info('ingredients') WHERE name = 'last_updated'")
    .get();
  if (!lastUpdatedCol) {
    database.exec(
      "ALTER TABLE ingredients ADD COLUMN last_updated TEXT NOT NULL DEFAULT (datetime('now'))"
    );
    // Backfill any NULL values just to be safe
    database.exec(
      "UPDATE ingredients SET last_updated = datetime('now') WHERE last_updated IS NULL"
    );
  }

  // Migration: add category column if missing
  const categoryCol = database
    .prepare("SELECT name FROM pragma_table_info('ingredients') WHERE name = 'category'")
    .get();
  if (!categoryCol) {
    database.exec('ALTER TABLE ingredients ADD COLUMN category TEXT');
    database.exec("UPDATE ingredients SET category = 'Ingredient' WHERE category IS NULL");
  }

  // Seed exactly two users (Shared Role: Admin and Staff)
  const userCount = database.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number };
  if (userCount.count !== 2) {
    database.prepare('DELETE FROM users').run();
    const insertUser = database.prepare(
      'INSERT INTO users (name, username, password, role) VALUES (?, ?, ?, ?)'
    );
    insertUser.run('Administrator', 'admin', '123', 'admin');
    insertUser.run('Service Staff', 'staff', '123', 'staff');
  }

  // Seed a minimal dataset to make the UI useful on first run
  const { count } = database
    .prepare('SELECT COUNT(*) AS count FROM menu_items')
    .get() as { count: number };

  if (count === 0) {
    const insertMenu = database.prepare(
      'INSERT INTO menu_items (name, price, category) VALUES (?, ?, ?)'
    );
    const insertIngredient = database.prepare(
      'INSERT INTO ingredients (name, stock_quantity, unit) VALUES (?, ?, ?)'
    );
    const insertRecipe = database.prepare(
      'INSERT INTO product_recipes (menu_item_id, ingredient_id, quantity_needed) VALUES (?, ?, ?)'
    );

    const seed = database.transaction(() => {
      const classicBurgerId = Number(
        insertMenu.run("Classic Burger", 120, "Burger").lastInsertRowid
      );
      const friesId = Number(
        insertMenu.run("French Fries", 60, "Side").lastInsertRowid
      );

      const bunId = Number(
        insertIngredient.run("Burger Bun", 100, "pcs").lastInsertRowid
      );
      const pattyId = Number(
        insertIngredient.run("Beef Patty", 80, "pcs").lastInsertRowid
      );
      const cheeseId = Number(
        insertIngredient.run("Cheese Slice", 200, "pcs").lastInsertRowid
      );
      const potatoId = Number(
        insertIngredient.run("Potato", 10000, "g").lastInsertRowid
      );

      // Classic Burger recipe
      insertRecipe.run(classicBurgerId, bunId, 1);
      insertRecipe.run(classicBurgerId, pattyId, 1);
      insertRecipe.run(classicBurgerId, cheeseId, 1);

      // Fries recipe
      insertRecipe.run(friesId, potatoId, 150);
    });

    seed();
  }
}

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

export type IngredientInput = {
  name: string;
  stockQuantity: number;
  unit: string;
  reorderLevel: number;
  supplier?: string | null;
  lastUpdated?: string | null;
  category?: string | null;
};

export type MenuItemUpdate = {
  name?: string;
  price?: number;
};

export type IngredientUpdate = {
  name?: string;
  stockQuantity?: number;
  unit?: string;
  reorderLevel?: number;
  supplier?: string | null;
  lastUpdated?: string | null;
  category?: string | null;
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

export function loginUser(username: string, password: string): User | null {
  const database = getDb();
  const row = database
    .prepare(
      'SELECT id, name, username, role FROM users WHERE username = ? AND password = ?'
    )
    .get(username, password) as
    | { id: number; name: string; username: string; role: string }
    | undefined;
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    role: row.role as UserRole,
  };
}

export function getDashboardStats(): DashboardStats {
  const database = getDb();

  const revenueRow = database
    .prepare(
      `SELECT COALESCE(SUM(total), 0) AS total FROM orders WHERE date(created_at, 'localtime') = date('now', 'localtime')`
    )
    .get() as { total: number };

  const ordersRow = database
    .prepare(
      `SELECT COUNT(*) AS cnt FROM orders WHERE date(created_at, 'localtime') = date('now', 'localtime')`
    )
    .get() as { cnt: number };

  const menuRow = database
    .prepare('SELECT COUNT(*) AS cnt FROM menu_items')
    .get() as { cnt: number };

  const lowStockRow = database
    .prepare(
      'SELECT COUNT(*) AS cnt FROM ingredients WHERE stock_quantity <= reorder_level'
    )
    .get() as { cnt: number };

  return {
    totalRevenue: revenueRow.total ?? 0,
    todayOrders: ordersRow.cnt ?? 0,
    activeMenuItems: menuRow.cnt ?? 0,
    lowStockCount: lowStockRow.cnt ?? 0,
  };
}

export function getAllIngredients(): Ingredient[] {
  const database = getDb();
  const rows = database
    .prepare(
      'SELECT id, name, stock_quantity, unit, reorder_level, supplier, last_updated, category FROM ingredients ORDER BY id'
    )
    .all() as Array<{
      id: number;
      name: string;
      stock_quantity: number;
      unit: string;
      reorder_level: number;
      supplier?: string | null;
      last_updated?: string | null;
      category?: string | null;
    }>;
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    stockQuantity: r.stock_quantity,
    unit: r.unit,
    reorderLevel: r.reorder_level ?? 20,
    supplier: r.supplier ?? null,
    lastUpdated: r.last_updated ?? null,
    category: r.category ?? 'Ingredient',
  }));
}

export function adjustStock(
  id: number,
  amount: number,
  reason: string
): void {
  const database = getDb();
  const getStock = database.prepare(
    'SELECT stock_quantity FROM ingredients WHERE id = ?'
  );
  const updateStock = database.prepare(
    'UPDATE ingredients SET stock_quantity = stock_quantity + ? WHERE id = ?'
  );
  const insertLog = database.prepare(
    'INSERT INTO inventory_logs (ingredient_id, change_amount, reason, created_at) VALUES (?, ?, ?, datetime(\'now\'))'
  );

  const tx = database.transaction(() => {
    const row = getStock.get(id) as { stock_quantity: number } | undefined;
    if (!row) {
      throw new Error(`Ingredient ${id} not found.`);
    }
    const newStock = row.stock_quantity + amount;
    if (newStock < 0) {
      throw new Error(
        `Cannot adjust: resulting stock would be negative (${newStock}).`
      );
    }
    updateStock.run(amount, id);
    insertLog.run(id, amount, reason);
  });

  tx();
}

export function getIngredientHistory(id: number): InventoryLog[] {
  const database = getDb();
  const rows = database
    .prepare(
      'SELECT id, ingredient_id, change_amount, reason, created_at FROM inventory_logs WHERE ingredient_id = ? ORDER BY created_at DESC'
    )
    .all(id) as Array<{
      id: number;
      ingredient_id: number;
      change_amount: number;
      reason: string;
      created_at: string;
    }>;
  return rows.map((r) => ({
    id: r.id,
    ingredientId: r.ingredient_id,
    changeAmount: r.change_amount,
    reason: r.reason,
    createdAt: r.created_at,
  }));
}

// Simple menu fetch (without recipes) kept for backwards compatibility
export function getMenu(): MenuItemWithRecipes[] {
  const database = getDb();
  const rows = database
    .prepare('SELECT id, name, price, category FROM menu_items ORDER BY id')
    .all() as Array<{
      id: number;
      name: string;
      price: number;
      category: string;
    }>;

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    price: row.price,
    category: row.category,
    ingredients: [],
  }));
}

// New: fetch menu items together with their recipe ingredients
export function getMenuWithRecipes(): MenuItemWithRecipes[] {
  const database = getDb();

  const rows = database
    .prepare(
      `
      SELECT
        m.id AS menu_item_id,
        m.name AS menu_item_name,
        m.price,
        m.category,
        i.id AS ingredient_id,
        i.name AS ingredient_name,
        i.stock_quantity,
        i.unit,
        pr.quantity_needed
      FROM menu_items m
      LEFT JOIN product_recipes pr ON pr.menu_item_id = m.id
      LEFT JOIN ingredients i ON i.id = pr.ingredient_id
      ORDER BY m.id, i.name
    `
    )
    .all() as Array<{
      menu_item_id: number;
      menu_item_name: string;
      price: number;
      category: string;
      ingredient_id: number | null;
      ingredient_name: string | null;
      stock_quantity: number | null;
      unit: string | null;
      quantity_needed: number | null;
    }>;

  const byMenu = new Map<number, MenuItemWithRecipes>();

  for (const row of rows) {
    let menu = byMenu.get(row.menu_item_id);
    if (!menu) {
      menu = {
        id: row.menu_item_id,
        name: row.menu_item_name,
        price: row.price,
        category: row.category,
        ingredients: [],
      };
      byMenu.set(row.menu_item_id, menu);
    }

    if (row.ingredient_id !== null) {
      menu.ingredients.push({
        id: row.ingredient_id,
        name: row.ingredient_name ?? '',
        stockQuantity: row.stock_quantity ?? 0,
        unit: row.unit ?? '',
        quantityNeeded: row.quantity_needed ?? 0,
      });
    }
  }

  return Array.from(byMenu.values());
}

export function addMenuItem(item: MenuItemInput): number {
  const database = getDb();
  const insertMenu = database.prepare(
    'INSERT INTO menu_items (name, category, price) VALUES (?, ?, ?)'
  );
  const insertRecipe = database.prepare(
    'INSERT INTO product_recipes (menu_item_id, ingredient_id, quantity_needed) VALUES (?, ?, ?)'
  );

  const tx = database.transaction(() => {
    const result = insertMenu.run(item.name, item.category, item.price);
    const menuItemId = Number(result.lastInsertRowid);
    for (const r of item.recipe) {
      insertRecipe.run(menuItemId, r.ingredientId, r.quantity);
    }
    return menuItemId;
  });

  return tx();
}

export function addIngredient(item: IngredientInput): Ingredient {
  const database = getDb();
  const stmt = database.prepare(
    `INSERT INTO ingredients (name, stock_quantity, unit, reorder_level, supplier, last_updated, category)
     VALUES (?, ?, ?, ?, ?, COALESCE(?, datetime('now')), ?)`
  );

  const result = stmt.run(
    item.name,
    item.stockQuantity,
    item.unit,
    item.reorderLevel,
    item.supplier ?? null,
    item.lastUpdated ?? null,
    item.category ?? 'Ingredient'
  );

  const id = Number(result.lastInsertRowid);
  const row = database
    .prepare(
      'SELECT id, name, stock_quantity, unit, reorder_level, supplier, last_updated, category FROM ingredients WHERE id = ?'
    )
    .get(id) as {
      id: number;
      name: string;
      stock_quantity: number;
      unit: string;
      reorder_level: number;
      supplier?: string | null;
      last_updated?: string | null;
      category?: string | null;
    };

  return {
    id: row.id,
    name: row.name,
    stockQuantity: row.stock_quantity,
    unit: row.unit,
    reorderLevel: row.reorder_level ?? 20,
    supplier: row.supplier ?? null,
    lastUpdated: row.last_updated ?? null,
    category: row.category ?? 'Ingredient',
  };
}

export function updateIngredient(id: number, updates: IngredientUpdate): void {
  const database = getDb();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (updates.name !== undefined) {
    fields.push('name = ?');
    values.push(updates.name);
  }
  if (updates.stockQuantity !== undefined) {
    fields.push('stock_quantity = ?');
    values.push(updates.stockQuantity);
  }
  if (updates.unit !== undefined) {
    fields.push('unit = ?');
    values.push(updates.unit);
  }
  if (updates.reorderLevel !== undefined) {
    fields.push('reorder_level = ?');
    values.push(updates.reorderLevel);
  }
  if (updates.supplier !== undefined) {
    fields.push('supplier = ?');
    values.push(updates.supplier ?? null);
  }
  if (updates.category !== undefined) {
    fields.push('category = ?');
    values.push(updates.category ?? 'Ingredient');
  }
  if (updates.lastUpdated !== undefined) {
    fields.push('last_updated = ?');
    values.push(updates.lastUpdated);
  } else {
    // If we are updating anything, keep last_updated fresh
    if (fields.length > 0) {
      fields.push("last_updated = datetime('now')");
    }
  }

  if (fields.length === 0) return;

  values.push(id);
  database
    .prepare(`UPDATE ingredients SET ${fields.join(', ')} WHERE id = ?`)
    .run(...values);
}

export function deleteIngredient(id: number): void {
  const database = getDb();
  database.prepare('DELETE FROM ingredients WHERE id = ?').run(id);
}

export function deleteMenuItem(id: number): void {
  const database = getDb();
  const deleteRecipes = database.prepare(
    'DELETE FROM product_recipes WHERE menu_item_id = ?'
  );
  const deleteMenu = database.prepare('DELETE FROM menu_items WHERE id = ?');

  const tx = database.transaction(() => {
    deleteRecipes.run(id);
    deleteMenu.run(id);
  });

  tx();
}

export function updateMenuItem(
  id: number,
  updates: MenuItemUpdate
): void {
  const database = getDb();
  const fields: string[] = [];
  const values: (string | number)[] = [];
  if (updates.name !== undefined) {
    fields.push('name = ?');
    values.push(updates.name);
  }
  if (updates.price !== undefined) {
    fields.push('price = ?');
    values.push(updates.price);
  }
  if (fields.length === 0) return;
  values.push(id);
  database.prepare(`UPDATE menu_items SET ${fields.join(', ')} WHERE id = ?`).run(...values);
}

export type SalesReportRow = {
  date: string;
  totalRevenue: number;
  totalOrders: number;
};

export function getSalesReport(
  type: 'daily' | 'weekly' | 'monthly'
): SalesReportRow[] {
  const database = getDb();

  if (type === 'daily') {
    const rows = database
      .prepare(
        `SELECT
          date(created_at, 'localtime') AS date,
          COALESCE(SUM(total), 0) AS total_revenue,
          COUNT(*) AS total_orders
         FROM orders
         GROUP BY date(created_at, 'localtime')
         ORDER BY date(created_at, 'localtime') DESC`
      )
      .all() as Array<{
        date: string;
        total_revenue: number;
        total_orders: number;
      }>;
    return rows.map((r) => ({
      date: r.date,
      totalRevenue: r.total_revenue ?? 0,
      totalOrders: r.total_orders ?? 0,
    }));
  }

  if (type === 'weekly') {
    const rows = database
      .prepare(
        `SELECT
          strftime('%Y-%W', created_at, 'localtime') AS period,
          COALESCE(SUM(total), 0) AS total_revenue,
          COUNT(*) AS total_orders
         FROM orders
         GROUP BY strftime('%Y-%W', created_at, 'localtime')
         ORDER BY period DESC`
      )
      .all() as Array<{
        period: string;
        total_revenue: number;
        total_orders: number;
      }>;
    return rows.map((r) => ({
      date: r.period ? `Week ${r.period}` : r.period,
      totalRevenue: r.total_revenue ?? 0,
      totalOrders: r.total_orders ?? 0,
    }));
  }

  // monthly
  const rows = database
    .prepare(
      `SELECT
        strftime('%Y-%m', created_at, 'localtime') AS period,
        COALESCE(SUM(total), 0) AS total_revenue,
        COUNT(*) AS total_orders
       FROM orders
       GROUP BY strftime('%Y-%m', created_at, 'localtime')
       ORDER BY period DESC`
    )
    .all() as Array<{
      period: string;
      total_revenue: number;
      total_orders: number;
    }>;
  return rows.map((r) => ({
    date: r.period ?? '',
    totalRevenue: r.total_revenue ?? 0,
    totalOrders: r.total_orders ?? 0,
  }));
}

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

// Returns orders with created_at as stored (React handles display). If date filtering
// is added later, use date(created_at, 'localtime') so "today" matches the user's calendar.
export function getAllOrders(): OrderSummary[] {
  const database = getDb();
  const rows = database
    .prepare(
      "SELECT id, total, datetime(created_at, 'localtime') AS created_at FROM orders ORDER BY created_at DESC"
    )
    .all() as Array<{ id: number; total: number; created_at: string }>;
  return rows.map((r) => ({
    id: r.id,
    totalAmount: r.total,
    createdAt: r.created_at,
  }));
}

export function getOrderDetails(orderId: number): OrderDetailItem[] {
  const database = getDb();
  const rows = database
    .prepare(
      `SELECT m.name, oi.quantity, oi.price_at_sale AS price
       FROM order_items oi
       JOIN menu_items m ON m.id = oi.menu_item_id
       WHERE oi.order_id = ?
       ORDER BY oi.id`
    )
    .all(orderId) as Array<{ name: string; quantity: number; price: number }>;
  return rows.map((r) => ({
    name: r.name,
    quantity: r.quantity,
    price: r.price,
  }));
}

export function addOrder(total: number): { id: number; total: number } {
  const database = getDb();
  const result = database
    .prepare('INSERT INTO orders (total) VALUES (?)')
    .run(total);

  return {
    id: Number(result.lastInsertRowid),
    total,
  };
}

// Smart order transaction that also updates inventory based on recipes
export function createOrderTransaction(
  items: OrderItemInput[]
): { orderId: number; total: number } {
  if (!items || items.length === 0) {
    throw new Error('Order must contain at least one item.');
  }

  const database = getDb();

  const insertOrder = database.prepare(
    'INSERT INTO orders (total) VALUES (?)'
  );
  const insertOrderItem = database.prepare(
    'INSERT INTO order_items (order_id, menu_item_id, quantity, price_at_sale) VALUES (?, ?, ?, ?)'
  );
  const getRecipe = database.prepare(
    'SELECT ingredient_id, quantity_needed FROM product_recipes WHERE menu_item_id = ?'
  );
  const updateIngredient = database.prepare(
    'UPDATE ingredients SET stock_quantity = stock_quantity - ? WHERE id = ?'
  );
  const getIngredientStock = database.prepare(
    'SELECT stock_quantity FROM ingredients WHERE id = ?'
  );
  const insertInventoryLog = database.prepare(
    "INSERT INTO inventory_logs (ingredient_id, change_amount, reason, created_at) VALUES (?, ?, 'Sale', datetime('now'))"
  );

  const tx = database.transaction(
    (orderItems: OrderItemInput[]): { orderId: number; total: number } => {
      const total = orderItems.reduce(
        (sum, item) => sum + item.priceAtSale * item.quantity,
        0
      );

      const orderResult = insertOrder.run(total);
      const orderId = Number(orderResult.lastInsertRowid);

      for (const item of orderItems) {
        if (item.quantity <= 0) {
          throw new Error('Item quantity must be greater than zero.');
        }

        insertOrderItem.run(
          orderId,
          item.menuItemId,
          item.quantity,
          item.priceAtSale
        );

        const recipeRows = getRecipe.all(item.menuItemId) as Array<{
          ingredient_id: number;
          quantity_needed: number;
        }>;

        for (const recipe of recipeRows) {
          const requiredQuantity = recipe.quantity_needed * item.quantity;
          updateIngredient.run(requiredQuantity, recipe.ingredient_id);
          insertInventoryLog.run(
            recipe.ingredient_id,
            -requiredQuantity
          );

          const stockRow = getIngredientStock.get(
            recipe.ingredient_id
          ) as { stock_quantity: number } | undefined;

          if (!stockRow) {
            throw new Error(
              `Ingredient ${recipe.ingredient_id} not found while updating stock.`
            );
          }

          if (stockRow.stock_quantity < 0) {
            throw new Error(
              `Insufficient stock for ingredient ${recipe.ingredient_id}.`
            );
          }
        }
      }

      return { orderId, total };
    }
  );

  return tx(items);
}

// ── Stock Receiving ──────────────────────────────────────────────────

export type SupplierRow = {
  id: number;
  name: string;
  contactInfo: string | null;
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

export type ReceiveDeliveryData = {
  supplierId: number;
  receivedByUserId: number;
  deliveryDate: string;
};

export type ReceiveDeliveryItem = {
  ingredientId: number;
  quantity: number;
  unitCost: number;
};

export function getSuppliers(): SupplierRow[] {
  const database = getDb();
  const rows = database
    .prepare('SELECT id, name, contact_info FROM suppliers ORDER BY name')
    .all() as Array<{ id: number; name: string; contact_info: string | null }>;
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    contactInfo: r.contact_info,
  }));
}

export function addSupplier(
  name: string,
  contactInfo?: string | null
): SupplierRow {
  const database = getDb();
  const result = database
    .prepare('INSERT INTO suppliers (name, contact_info) VALUES (?, ?)')
    .run(name, contactInfo ?? null);
  return {
    id: Number(result.lastInsertRowid),
    name,
    contactInfo: contactInfo ?? null,
  };
}

export function receiveDelivery(
  data: ReceiveDeliveryData,
  items: ReceiveDeliveryItem[]
): { deliveryId: number } {
  if (!items || items.length === 0) {
    throw new Error('Delivery must contain at least one item.');
  }

  const database = getDb();

  const insertDelivery = database.prepare(
    `INSERT INTO deliveries (supplier_id, received_by_user_id, total_cost, delivery_date)
     VALUES (?, ?, ?, ?)`
  );
  const insertItem = database.prepare(
    `INSERT INTO delivery_items (delivery_id, ingredient_id, quantity, unit_cost, subtotal)
     VALUES (?, ?, ?, ?, ?)`
  );
  const updateStock = database.prepare(
    `UPDATE ingredients SET stock_quantity = stock_quantity + ?, last_updated = datetime('now') WHERE id = ?`
  );
  const updateSupplier = database.prepare(
    `UPDATE ingredients SET supplier = ? WHERE id = ?`
  );
  const insertLog = database.prepare(
    `INSERT INTO inventory_logs (ingredient_id, change_amount, reason, created_at)
     VALUES (?, ?, 'Delivery', datetime('now'))`
  );
  const getSupplierName = database.prepare(
    'SELECT name FROM suppliers WHERE id = ?'
  );

  const tx = database.transaction(() => {
    // Calculate total cost
    const totalCost = items.reduce(
      (sum, i) => sum + i.quantity * i.unitCost,
      0
    );

    const deliveryResult = insertDelivery.run(
      data.supplierId,
      data.receivedByUserId,
      totalCost,
      data.deliveryDate
    );
    const deliveryId = Number(deliveryResult.lastInsertRowid);

    // Get supplier name for updating ingredient supplier field
    const supplierRow = getSupplierName.get(data.supplierId) as
      | { name: string }
      | undefined;
    const supplierName = supplierRow?.name ?? null;

    for (const item of items) {
      const subtotal = item.quantity * item.unitCost;
      insertItem.run(
        deliveryId,
        item.ingredientId,
        item.quantity,
        item.unitCost,
        subtotal
      );
      updateStock.run(item.quantity, item.ingredientId);
      updateSupplier.run(supplierName, item.ingredientId);
      insertLog.run(item.ingredientId, item.quantity);
    }

    return { deliveryId };
  });

  return tx();
}

export function getDeliveries(): DeliveryRow[] {
  const database = getDb();
  const rows = database
    .prepare(
      `SELECT
         d.id,
         d.delivery_date,
         s.name AS supplier_name,
         u.name AS received_by,
         d.total_cost,
         (SELECT COUNT(*) FROM delivery_items di WHERE di.delivery_id = d.id) AS item_count
       FROM deliveries d
       JOIN suppliers s ON s.id = d.supplier_id
       JOIN users u ON u.id = d.received_by_user_id
       ORDER BY d.created_at DESC`
    )
    .all() as Array<{
      id: number;
      delivery_date: string;
      supplier_name: string;
      received_by: string;
      total_cost: number;
      item_count: number;
    }>;

  return rows.map((r) => ({
    id: r.id,
    deliveryDate: r.delivery_date,
    supplierName: r.supplier_name,
    receivedBy: r.received_by,
    itemCount: r.item_count,
    totalCost: r.total_cost,
    status: 'received',
  }));
}

export function getDeliveryItems(deliveryId: number): DeliveryItemRow[] {
  const database = getDb();
  const rows = database
    .prepare(
      `SELECT
         di.id,
         i.name AS ingredient_name,
         di.quantity,
         di.unit_cost,
         di.subtotal
       FROM delivery_items di
       JOIN ingredients i ON i.id = di.ingredient_id
       WHERE di.delivery_id = ?
       ORDER BY di.id`
    )
    .all(deliveryId) as Array<{
      id: number;
      ingredient_name: string;
      quantity: number;
      unit_cost: number;
      subtotal: number;
    }>;

  return rows.map((r) => ({
    id: r.id,
    ingredientName: r.ingredient_name,
    quantity: r.quantity,
    unitCost: r.unit_cost,
    subtotal: r.subtotal,
  }));
}

