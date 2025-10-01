import express from 'express';
import db from '../database.js';
import { randomUUID } from 'crypto';

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();

    const ordersWithItems = orders.map(order => {
      const orderItems = db.prepare(`
        SELECT oi.*, mi.name, mi.description, mi.category
        FROM order_items oi
        JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE oi.order_id = ?
      `).all(order.id);

      return {
        ...order,
        order_items: orderItems.map(item => ({
          ...item,
          menu_items: {
            name: item.name,
            description: item.description,
            category: item.category
          }
        }))
      };
    });

    res.json(ordersWithItems);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { table_number, customer_name, items } = req.body;

    const total = items.reduce((sum, item) => {
      const menuItem = db.prepare('SELECT price FROM menu_items WHERE id = ?').get(item.menu_item_id);
      return sum + (menuItem.price * item.quantity);
    }, 0);

    const orderId = randomUUID();

    const orderStmt = db.prepare(`
      INSERT INTO orders (id, table_number, customer_name, status, total_amount)
      VALUES (?, ?, ?, 'pending', ?)
    `);

    orderStmt.run(orderId, table_number, customer_name || '', total);

    const itemStmt = db.prepare(`
      INSERT INTO order_items (id, order_id, menu_item_id, quantity, price_at_order)
      VALUES (?, ?, ?, ?, ?)
    `);

    for (const item of items) {
      const menuItem = db.prepare('SELECT price FROM menu_items WHERE id = ?').get(item.menu_item_id);
      itemStmt.run(randomUUID(), orderId, item.menu_item_id, item.quantity, menuItem.price);
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    const orderItems = db.prepare(`
      SELECT oi.*, mi.name, mi.description, mi.category
      FROM order_items oi
      JOIN menu_items mi ON oi.menu_item_id = mi.id
      WHERE oi.order_id = ?
    `).all(orderId);

    res.status(201).json({
      ...order,
      order_items: orderItems.map(item => ({
        ...item,
        menu_items: {
          name: item.name,
          description: item.description,
          category: item.category
        }
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const stmt = db.prepare(`
      UPDATE orders
      SET status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(status, id);

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/reports/daily/:date', (req, res) => {
  try {
    const { date } = req.params;
    const startDate = `${date} 00:00:00`;
    const endDate = `${date} 23:59:59`;

    const orders = db.prepare(`
      SELECT * FROM orders
      WHERE created_at >= ? AND created_at <= ?
    `).all(startDate, endDate);

    const ordersWithItems = orders.map(order => {
      const orderItems = db.prepare(`
        SELECT oi.*, mi.name, mi.description, mi.category
        FROM order_items oi
        JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE oi.order_id = ?
      `).all(order.id);

      return {
        ...order,
        order_items: orderItems.map(item => ({
          ...item,
          menu_items: {
            name: item.name,
            description: item.description,
            category: item.category
          }
        }))
      };
    });

    const totalRevenue = orders.reduce((sum, order) => sum + order.total_amount, 0);

    const popularItems = db.prepare(`
      SELECT
        mi.id as menu_item_id,
        mi.name,
        mi.category,
        SUM(oi.quantity) as total_quantity,
        SUM(oi.quantity * oi.price_at_order) as total_revenue
      FROM order_items oi
      JOIN menu_items mi ON oi.menu_item_id = mi.id
      JOIN orders o ON oi.order_id = o.id
      WHERE o.created_at >= ? AND o.created_at <= ?
      GROUP BY mi.id, mi.name, mi.category
      ORDER BY total_quantity DESC
      LIMIT 10
    `).all(startDate, endDate);

    res.json({
      date,
      total_revenue: totalRevenue,
      total_orders: orders.length,
      orders: ordersWithItems,
      popular_items: popularItems
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
