const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// All cart routes require user to be authenticated
router.use(authenticateToken);

// GET current user's cart items
router.get('/', (req, res) => {
  try {
    const userId = req.user.id;
    const stmt = db.prepare(`
      SELECT
        ci.id AS cart_id,
        ci.quantity,
        p.id AS product_id,
        p.name,
        p.price,
        p.image_url,
        p.stock,
        p.category
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ?
      ORDER BY ci.id DESC
    `);

    const items = stmt.all(userId);
    res.json(items);
  } catch (err) {
    console.error('Fetch cart error:', err);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
});

// POST add item to cart
router.post('/', (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({ error: 'Invalid quantity' });
    }

    // Check product exists and has stock
    const productStmt = db.prepare('SELECT * FROM products WHERE id = ?');
    const product = productStmt.get(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if already in cart
    const existingStmt = db.prepare(
      'SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?'
    );
    const existing = existingStmt.get(userId, productId);

    if (existing) {
      const newQty = existing.quantity + qty;
      const updateStmt = db.prepare(
        'UPDATE cart_items SET quantity = ? WHERE id = ?'
      );
      updateStmt.run(newQty, existing.id);
      return res.json({ message: 'Cart item updated', cart_id: existing.id, quantity: newQty });
    } else {
      const insertStmt = db.prepare(
        'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)'
      );
      const result = insertStmt.run(userId, productId, qty);
      return res.status(201).json({
        message: 'Item added to cart',
        cart_id: result.lastInsertRowid,
        quantity: qty
      });
    }
  } catch (err) {
    console.error('Add to cart error:', err);
    res.status(500).json({ error: 'Failed to add item to cart' });
  }
});

// PUT update cart item quantity
router.put('/:id', (req, res) => {
  try {
    const userId = req.user.id;
    const cartId = req.params.id;
    const { quantity } = req.body;

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({ error: 'Quantity must be at least 1' });
    }

    const checkStmt = db.prepare('SELECT id FROM cart_items WHERE id = ? AND user_id = ?');
    const item = checkStmt.get(cartId, userId);
    if (!item) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    const updateStmt = db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?');
    updateStmt.run(qty, cartId);

    res.json({ message: 'Quantity updated', quantity: qty });
  } catch (err) {
    console.error('Update cart error:', err);
    res.status(500).json({ error: 'Failed to update cart' });
  }
});

// DELETE remove item from cart
router.delete('/:id', (req, res) => {
  try {
    const userId = req.user.id;
    const cartId = req.params.id;

    const deleteStmt = db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?');
    const result = deleteStmt.run(cartId, userId);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    res.json({ message: 'Item removed from cart' });
  } catch (err) {
    console.error('Remove cart error:', err);
    res.status(500).json({ error: 'Failed to remove cart item' });
  }
});

// DELETE clear all items from user cart
router.delete('/', (req, res) => {
  try {
    const userId = req.user.id;
    const deleteStmt = db.prepare('DELETE FROM cart_items WHERE user_id = ?');
    deleteStmt.run(userId);
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    console.error('Clear cart error:', err);
    res.status(500).json({ error: 'Failed to clear cart' });
  }
});

module.exports = router;
