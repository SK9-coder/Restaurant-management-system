import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database(path.join(__dirname, 'restaurant.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS menu_items (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    price REAL NOT NULL CHECK (price >= 0),
    category TEXT NOT NULL DEFAULT 'Other',
    available INTEGER DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    table_number INTEGER NOT NULL CHECK (table_number > 0),
    customer_name TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'served', 'completed')),
    total_amount REAL DEFAULT 0 CHECK (total_amount >= 0),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    menu_item_id TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price_at_order REAL NOT NULL CHECK (price_at_order >= 0),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE RESTRICT
  );

  CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
  CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
  CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
  CREATE INDEX IF NOT EXISTS idx_order_items_menu_item_id ON order_items(menu_item_id);
`);

const countItems = db.prepare('SELECT COUNT(*) as count FROM menu_items').get();

if (countItems.count === 0) {
  const insertItem = db.prepare(`
    INSERT INTO menu_items (id, name, description, price, category)
    VALUES (?, ?, ?, ?, ?)
  `);

  const sampleItems = [
    ['1', 'Caesar Salad', 'Fresh romaine lettuce with caesar dressing and croutons', 8.99, 'Appetizer'],
    ['2', 'Chicken Wings', 'Spicy buffalo wings served with blue cheese dip', 12.99, 'Appetizer'],
    ['3', 'Grilled Salmon', 'Fresh Atlantic salmon with seasonal vegetables', 24.99, 'Main Course'],
    ['4', 'Beef Burger', 'Angus beef patty with lettuce, tomato, and fries', 15.99, 'Main Course'],
    ['5', 'Margherita Pizza', 'Classic pizza with mozzarella, tomato, and basil', 14.99, 'Main Course'],
    ['6', 'Pasta Carbonara', 'Creamy pasta with bacon and parmesan', 16.99, 'Main Course'],
    ['7', 'Chocolate Lava Cake', 'Warm chocolate cake with vanilla ice cream', 7.99, 'Dessert'],
    ['8', 'Tiramisu', 'Classic Italian coffee-flavored dessert', 8.99, 'Dessert'],
    ['9', 'Coca Cola', 'Refreshing soft drink', 2.99, 'Beverage'],
    ['10', 'Fresh Orange Juice', 'Freshly squeezed orange juice', 4.99, 'Beverage']
  ];

  const insertMany = db.transaction((items) => {
    for (const item of items) {
      insertItem.run(...item);
    }
  });

  insertMany(sampleItems);
}

export default db;
