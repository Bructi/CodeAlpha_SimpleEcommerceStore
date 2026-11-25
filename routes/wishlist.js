const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

// GET wishlisted product IDs for current user
router.get('/ids', (req, res) => {
  try {
    const userId = req.user.id;
    const stmt = db.prepare('SELECT product_id FROM wishlist_items WHERE user_id = ?');
    const rows = stmt.all(userId);
    res.json(rows.map(r => r.product_id));
  } catch (err) {
    console.error('Fetch wishlist IDs error:', err);
    res.status(500).json({ error: 'Failed to fetch wishlist IDs' });
  }
});

// GET all wishlisted products for current user
router.get('/', (req, res) => {
  try {
    const userId = req.user.id;
    const stmt = db.prepare(`
      SELECT p.*, w.created_at as wishlisted_at
      FROM wishlist_items w
      JOIN products p ON w.product_id = p.id
      WHERE w.user_id = ?
      ORDER BY w.id DESC
    `);
    const products = stmt.all(userId);
    res.json(products);
  } catch (err) {
    console.error('Fetch wishlist error:', err);
    res.status(500).json({ error: 'Failed to fetch wishlist' });
  }
});

// POST toggle wishlist item
router.post('/toggle', (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    const checkStmt = db.prepare('SELECT id FROM wishlist_items WHERE user_id = ? AND product_id = ?');
    const existing = checkStmt.get(userId, productId);

    if (existing) {
      const deleteStmt = db.prepare('DELETE FROM wishlist_items WHERE id = ?');
      deleteStmt.run(existing.id);
      return res.json({ wishlisted: false, message: 'Removed from Wishlist' });
    } else {
      const insertStmt = db.prepare('INSERT INTO wishlist_items (user_id, product_id) VALUES (?, ?)');
      insertStmt.run(userId, productId);
      return res.json({ wishlisted: true, message: 'Saved to Wishlist ❤️' });
    }
  } catch (err) {
    console.error('Toggle wishlist error:', err);
    res.status(500).json({ error: 'Failed to toggle wishlist' });
  }
});

module.exports = router;
