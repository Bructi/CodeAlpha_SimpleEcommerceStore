const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

const VALID_COUPONS = {
  'FASHION20': { type: 'percent', value: 20, desc: '20% Off Spring Collection' },
  'ARENA15': { type: 'percent', value: 15, desc: '15% Off FashionArena Member Special' },
  'WELCOME10': { type: 'fixed', value: 10, desc: '$10 Off Welcome Gift' },
  'VIP30': { type: 'percent', value: 30, desc: '30% Off VIP Runway Pass' }
};

// POST validate coupon code
router.post('/validate-coupon', (req, res) => {
  try {
    const { code, subtotal = 0 } = req.body;
    if (!code) {
      return res.status(400).json({ error: 'Please enter a coupon code' });
    }

    const cleanCode = code.trim().toUpperCase();
    const coupon = VALID_COUPONS[cleanCode];

    if (!coupon) {
      return res.status(400).json({ error: 'Invalid or expired coupon code. Try FASHION20 or ARENA15' });
    }

    let discount = 0;
    if (coupon.type === 'percent') {
      discount = Math.round((subtotal * (coupon.value / 100)) * 100) / 100;
    } else if (coupon.type === 'fixed') {
      discount = Math.min(subtotal, coupon.value);
    }

    res.json({
      valid: true,
      code: cleanCode,
      desc: coupon.desc,
      discount: Math.round(discount * 100) / 100
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to validate coupon' });
  }
});

// POST create order from current cart
router.post('/', (req, res) => {
  try {
    const userId = req.user.id;
    const {
      paymentMethod = 'Credit / Debit Card',
      shippingAddress = '124 Innovation Way, Tech Park, CA 94016',
      couponCode = ''
    } = req.body;

    // 1. Fetch user's cart items with product details
    const cartStmt = db.prepare(`
      SELECT
        ci.id AS cart_id,
        ci.quantity,
        p.id AS product_id,
        p.name,
        p.price,
        p.stock,
        p.image_url
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ?
    `);
    const cartItems = cartStmt.all(userId);

    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty' });
    }

    // 2. Validate stock for each item
    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for "${item.name}". Only ${item.stock} available.`
        });
      }
    }

    // 3. Calculate subtotal and coupon discount
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    let discount = 0;
    let appliedCoupon = '';
    if (couponCode && VALID_COUPONS[couponCode.trim().toUpperCase()]) {
      appliedCoupon = couponCode.trim().toUpperCase();
      const coup = VALID_COUPONS[appliedCoupon];
      if (coup.type === 'percent') {
        discount = Math.round((subtotal * (coup.value / 100)) * 100) / 100;
      } else if (coup.type === 'fixed') {
        discount = Math.min(subtotal, coup.value);
      }
    }

    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = Math.round(taxableAmount * 0.05 * 100) / 100; // 5% standard tax
    const total = Math.round((taxableAmount + tax) * 100) / 100;
    const invoiceNo = `INV-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    // 4. Create Order
    const insertOrderStmt = db.prepare(`
      INSERT INTO orders (user_id, total, status, payment_method, shipping_address, invoice_no, discount, coupon_code)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const orderResult = insertOrderStmt.run(userId, total, 'Processing', paymentMethod, shippingAddress, invoiceNo, discount, appliedCoupon);
    const orderId = orderResult.lastInsertRowid;

    // 5. Insert order items & decrement stock
    const insertItemStmt = db.prepare(`
      INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase)
      VALUES (?, ?, ?, ?)
    `);
    const updateStockStmt = db.prepare(`
      UPDATE products SET stock = stock - ? WHERE id = ?
    `);

    for (const item of cartItems) {
      insertItemStmt.run(orderId, item.product_id, item.quantity, item.price);
      updateStockStmt.run(item.quantity, item.product_id);
    }

    // 6. Clear user's cart
    const clearCartStmt = db.prepare('DELETE FROM cart_items WHERE user_id = ?');
    clearCartStmt.run(userId);

    // 7. Get user details for receipt
    const userStmt = db.prepare('SELECT name, email FROM users WHERE id = ?');
    const user = userStmt.get(userId);

    res.status(201).json({
      message: 'Order placed successfully!',
      orderId,
      invoiceNo,
      subtotal: Math.round(subtotal * 100) / 100,
      discount,
      couponCode: appliedCoupon,
      tax,
      total,
      paymentMethod,
      shippingAddress,
      customer: user,
      itemCount: cartItems.length,
      items: cartItems.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        image_url: item.image_url,
        total: Math.round(item.quantity * item.price * 100) / 100
      })),
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('Order creation error:', err);
    res.status(500).json({ error: 'Failed to process order' });
  }
});

// PATCH update order status (e.g., mark as 'Delivered' or 'Shipped')
router.patch('/:id/status', (req, res) => {
  try {
    const userId = req.user.id;
    const orderId = req.params.id;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const checkStmt = db.prepare('SELECT id FROM orders WHERE id = ? AND user_id = ?');
    const order = checkStmt.get(orderId, userId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const updateStmt = db.prepare('UPDATE orders SET status = ? WHERE id = ?');
    updateStmt.run(status, orderId);

    res.json({ message: 'Order status updated', status });
  } catch (err) {
    console.error('Update status error:', err);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// GET single order receipt details
router.get('/:id/receipt', (req, res) => {
  try {
    const userId = req.user.id;
    const orderId = req.params.id;

    const orderStmt = db.prepare(`
      SELECT o.*, u.name as customer_name, u.email as customer_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.id = ? AND o.user_id = ?
    `);
    const order = orderStmt.get(orderId, userId);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const itemsStmt = db.prepare(`
      SELECT
        oi.id,
        oi.product_id,
        oi.quantity,
        oi.price_at_purchase as price,
        p.name,
        p.image_url
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `);
    const items = itemsStmt.all(order.id);

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discount = order.discount || 0;
    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round(taxable * 0.05 * 100) / 100;

    res.json({
      orderId: order.id,
      invoiceNo: order.invoice_no || `INV-2026-${order.id.toString().padStart(6, '0')}`,
      status: order.status,
      createdAt: order.created_at,
      paymentMethod: order.payment_method || 'Credit Card',
      shippingAddress: order.shipping_address || '124 Innovation Way, Tech Park, CA 94016',
      customer: {
        name: order.customer_name,
        email: order.customer_email
      },
      subtotal: Math.round(subtotal * 100) / 100,
      discount: Math.round(discount * 100) / 100,
      couponCode: order.coupon_code || '',
      tax,
      shipping: 0.00,
      total: order.total,
      items: items.map(i => ({
        ...i,
        total: Math.round(i.quantity * i.price * 100) / 100
      }))
    });
  } catch (err) {
    console.error('Fetch receipt error:', err);
    res.status(500).json({ error: 'Failed to fetch receipt' });
  }
});

// GET user's orders
router.get('/', (req, res) => {
  try {
    const userId = req.user.id;

    const ordersStmt = db.prepare(`
      SELECT id, total, status, payment_method, shipping_address, invoice_no, created_at
      FROM orders
      WHERE user_id = ?
      ORDER BY id DESC
    `);
    const orders = ordersStmt.all(userId);

    const itemsStmt = db.prepare(`
      SELECT
        oi.id,
        oi.product_id,
        oi.quantity,
        oi.price_at_purchase,
        p.name AS product_name,
        p.image_url
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `);

    const result = orders.map(order => {
      const items = itemsStmt.all(order.id);
      return {
        ...order,
        items
      };
    });

    res.json(result);
  } catch (err) {
    console.error('Fetch orders error:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// GET single order details
router.get('/:id', (req, res) => {
  try {
    const userId = req.user.id;
    const orderId = req.params.id;

    const orderStmt = db.prepare(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?'
    );
    const order = orderStmt.get(orderId, userId);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const itemsStmt = db.prepare(`
      SELECT
        oi.id,
        oi.product_id,
        oi.quantity,
        oi.price_at_purchase,
        p.name AS product_name,
        p.image_url
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `);
    const items = itemsStmt.all(order.id);

    res.json({
      ...order,
      items
    });
  } catch (err) {
    console.error('Fetch single order error:', err);
    res.status(500).json({ error: 'Failed to fetch order details' });
  }
});

module.exports = router;
