import express from 'express';
import db from '../database.js';
import { randomUUID } from 'crypto';

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const items = db.prepare('SELECT * FROM menu_items ORDER BY category, name').all();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, description, price, category, available } = req.body;
    const id = randomUUID();

    const stmt = db.prepare(`
      INSERT INTO menu_items (id, name, description, price, category, available)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(id, name, description || '', price, category, available ? 1 : 0);

    const item = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(id);
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, category, available } = req.body;

    const stmt = db.prepare(`
      UPDATE menu_items
      SET name = ?, description = ?, price = ?, category = ?, available = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(name, description || '', price, category, available ? 1 : 0, id);

    const item = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(id);
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM menu_items WHERE id = ?');
    stmt.run(id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
