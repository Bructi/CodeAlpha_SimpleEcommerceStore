const bcrypt = require('bcryptjs');
const db = require('./config/db');

const sampleProducts = [
  // --- Electronics ---
  {
    name: 'Sony WH-1000XM5 Wireless Headphones',
    description: 'Industry-leading noise canceling with two processors, 8 microphones, and ultra-comfortable lightweight design.',
    price: 348.00,
    image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&auto=format&fit=crop&q=80',
    category: 'Electronics',
    stock: 25,
    rating: 4.9,
    review_count: 342
  },
  {
    name: 'Apple Watch Series 9 GPS 45mm',
    description: 'Powerful S9 SiP chip, double tap gesture control, brighter display, and advanced health sensors.',
    price: 399.00,
    image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&auto=format&fit=crop&q=80',
    category: 'Electronics',
    stock: 18,
    rating: 4.8,
    review_count: 512
  },
  {
    name: 'Fujifilm X-T30 II Mirrorless Camera',
    description: 'Compact 26.1MP X-Trans CMOS 4 sensor with advanced 4K/30p video and iconic film simulation modes.',
    price: 899.99,
    image_url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=700&auto=format&fit=crop&q=80',
    category: 'Electronics',
    stock: 10,
    rating: 4.9,
    review_count: 188
  },
  {
    name: 'Keychron Q1 Pro Wireless Mechanical Keyboard',
    description: 'Full aluminum CNC machined body, hot-swappable tactile Gateron Jupiter banana switches, and QMK/VIA support.',
    price: 198.50,
    image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=700&auto=format&fit=crop&q=80',
    category: 'Electronics',
    stock: 30,
    rating: 4.8,
    review_count: 240
  },
  {
    name: 'Logitech MX Master 3S Ergonomic Mouse',
    description: 'Quiet clicks, 8K DPI any-surface tracking sensor, and ultra-fast MagSpeed electromagnetic scrolling wheel.',
    price: 99.99,
    image_url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=700&auto=format&fit=crop&q=80',
    category: 'Electronics',
    stock: 45,
    rating: 4.9,
    review_count: 820
  },
  {
    name: 'Bose SoundLink Flex Bluetooth Speaker',
    description: 'Waterproof and dustproof (IP67) portable speaker with proprietary PositionIQ technology for clear, deep audio.',
    price: 149.00,
    image_url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=700&auto=format&fit=crop&q=80',
    category: 'Electronics',
    stock: 35,
    rating: 4.7,
    review_count: 165
  },

  // --- Fashion & Apparel ---
  {
    name: 'Heavyweight French Terry Cotton Hoodie',
    description: 'Tailored 450 GSM combed cotton hoodie with double-needle construction, ribbed side gussets, and pre-shrunk fit.',
    price: 68.00,
    image_url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=700&auto=format&fit=crop&q=80',
    category: 'Fashion & Apparel',
    stock: 50,
    rating: 4.8,
    review_count: 290
  },
  {
    name: 'Selvedge Denim Trucker Jacket',
    description: '14oz raw Japanese selvedge denim jacket with custom brass hardware and classic double pleated front.',
    price: 135.00,
    image_url: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=700&auto=format&fit=crop&q=80',
    category: 'Fashion & Apparel',
    stock: 22,
    rating: 4.7,
    review_count: 114
  },
  {
    name: 'Nike Air Max Retro Runners',
    description: 'Iconic visible air cushioning, premium leather and breathable textile upper for all-day athletic styling.',
    price: 140.00,
    image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&auto=format&fit=crop&q=80',
    category: 'Fashion & Apparel',
    stock: 28,
    rating: 4.9,
    review_count: 940
  },
  {
    name: 'Italian Leather Everyday Tote & Backpack',
    description: 'Handcrafted full-grain Italian leather convertible bag with padded 16-inch laptop pocket and brass zippers.',
    price: 185.00,
    image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&auto=format&fit=crop&q=80',
    category: 'Fashion & Apparel',
    stock: 15,
    rating: 4.9,
    review_count: 87
  },
  {
    name: 'Merino Wool Crewneck Sweater',
    description: '100% extrafine Merino wool from New Zealand. Ultra-soft, naturally temperature regulating and moisture-wicking.',
    price: 88.00,
    image_url: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=700&auto=format&fit=crop&q=80',
    category: 'Fashion & Apparel',
    stock: 32,
    rating: 4.7,
    review_count: 138
  },
  {
    name: 'Minimalist Polarized Sunglasses',
    description: 'Handcrafted acetate frames with UV400 polarized scratch-resistant lenses and 5-barrel German hinges.',
    price: 75.00,
    image_url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700&auto=format&fit=crop&q=80',
    category: 'Fashion & Apparel',
    stock: 40,
    rating: 4.6,
    review_count: 205
  },

  // --- Home & Living ---
  {
    name: 'Hydro Pro Insulated Steel Bottle 950ml',
    description: 'Triple-insulated pro-grade 18/8 stainless steel keeps water ice cold for 36 hours. Leakproof straw lid.',
    price: 36.00,
    image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=700&auto=format&fit=crop&q=80',
    category: 'Home & Living',
    stock: 65,
    rating: 4.8,
    review_count: 420
  },
  {
    name: 'Ceramic Pour-Over & Glass Server Set',
    description: 'Matte stoneware dripper paired with heat-resistant borosilicate glass carafe for artisan coffee extraction.',
    price: 44.50,
    image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=700&auto=format&fit=crop&q=80',
    category: 'Home & Living',
    stock: 30,
    rating: 4.9,
    review_count: 310
  },
  {
    name: 'Scandinavian Ceramic Minimalist Vase',
    description: 'Hand-thrown textured matte ceramic decorative vase for pampas grass, dried bouquets or tabletop accent.',
    price: 32.00,
    image_url: 'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?w=700&auto=format&fit=crop&q=80',
    category: 'Home & Living',
    stock: 25,
    rating: 4.7,
    review_count: 98
  },
  {
    name: 'Natural Woven Cotton Throw Blanket',
    description: 'Extra soft 100% breathable organic cotton herringbone weave with hand-knotted fringe. Machine washable.',
    price: 49.00,
    image_url: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=700&auto=format&fit=crop&q=80',
    category: 'Home & Living',
    stock: 35,
    rating: 4.8,
    review_count: 175
  },
  {
    name: 'Cast Iron Dutch Oven 5.5 Quart',
    description: 'Enameled cast iron delivers superior heat distribution and retention for baking artisan sourdough and braising.',
    price: 89.99,
    image_url: 'https://images.unsplash.com/photo-1584990347449-a2e1d70e3eb5?w=700&auto=format&fit=crop&q=80',
    category: 'Home & Living',
    stock: 18,
    rating: 4.9,
    review_count: 260
  },
  {
    name: 'Adjustable Warm LED Desk Lamp',
    description: 'Dimmable color temperature (2700K-6500K) with USB-C device charging port and memory preset touch control.',
    price: 54.00,
    image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700&auto=format&fit=crop&q=80',
    category: 'Home & Living',
    stock: 28,
    rating: 4.6,
    review_count: 140
  },

  // --- Wellness & Lifestyle ---
  {
    name: 'Aromatherapy Ultrasonic Mist Diffuser',
    description: 'Whisper-quiet essential oil diffuser with 500ml capacity, 7 ambient lights, and waterless auto-off safety.',
    price: 42.00,
    image_url: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=700&auto=format&fit=crop&q=80',
    category: 'Wellness & Lifestyle',
    stock: 40,
    rating: 4.8,
    review_count: 380
  },
  {
    name: 'Cedarwood & Wild Lavender Soy Candle',
    description: 'Hand-poured 100% American soy wax candle with clean crackling wood wick and natural essential oil fragrances.',
    price: 22.00,
    image_url: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=700&auto=format&fit=crop&q=80',
    category: 'Wellness & Lifestyle',
    stock: 55,
    rating: 4.9,
    review_count: 420
  },
  {
    name: 'Organic Botanical Face Glow Serum 50ml',
    description: 'Cold-pressed rosehip, jojoba, and Vitamin C complex for intense skin hydration and radiant skin barrier repair.',
    price: 38.00,
    image_url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=700&auto=format&fit=crop&q=80',
    category: 'Wellness & Lifestyle',
    stock: 34,
    rating: 4.9,
    review_count: 280
  },
  {
    name: 'High-Density Non-Slip Yoga Mat 6mm',
    description: 'Eco-friendly TPE alignment lines yoga mat with carrying strap. Superior joint cushioning and grip.',
    price: 45.00,
    image_url: 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=700&auto=format&fit=crop&q=80',
    category: 'Wellness & Lifestyle',
    stock: 30,
    rating: 4.8,
    review_count: 195
  },
  {
    name: 'Deep Tissue Muscle Massage Gun',
    description: 'Brushless high-torque motor with 30 speed levels, 6 interchangeable massage heads, and 6-hour battery life.',
    price: 79.99,
    image_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=700&auto=format&fit=crop&q=80',
    category: 'Wellness & Lifestyle',
    stock: 20,
    rating: 4.7,
    review_count: 310
  },
  {
    name: 'Ceramic Matcha Whisk & Bowl Set',
    description: 'Authentic 100-prong bamboo chasen, handcrafted ceramic matcha bowl with pouring spout, and bamboo scoop.',
    price: 32.50,
    image_url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=700&auto=format&fit=crop&q=80',
    category: 'Wellness & Lifestyle',
    stock: 26,
    rating: 4.9,
    review_count: 145
  }
];

// Demo users (passwords will be hashed)
const sampleUsers = [
  { name: 'Aniket Dhoke', email: 'aniket@example.com', password: 'Password123!' },
  { name: 'Sarah Mitchell', email: 'sarah@example.com', password: 'Password123!' },
  { name: 'Marcus Chen', email: 'marcus@example.com', password: 'Password123!' },
  { name: 'Priya Sharma', email: 'priya@example.com', password: 'Password123!' },
  { name: 'James Wilson', email: 'james@example.com', password: 'Password123!' }
];

// Realistic orders linked to users, with discount/coupon usage
const sampleOrders = [
  { userIdx: 0, status: 'Delivered', couponCode: 'FASHION20', discount: 69.60, paymentMethod: 'Credit Card', shippingAddress: '124 Runway Avenue, New York, NY 10001' },
  { userIdx: 1, status: 'Delivered', couponCode: 'WELCOME10', discount: 10.00, paymentMethod: 'PayPal', shippingAddress: '456 Vogue Street, Los Angeles, CA 90001' },
  { userIdx: 2, status: 'Courier In Transit', couponCode: 'ARENA15', discount: 44.85, paymentMethod: 'Credit Card', shippingAddress: '789 Haute Lane, Miami, FL 33101' },
  { userIdx: 3, status: 'Payment Authorized', couponCode: '', discount: 0, paymentMethod: 'Debit Card', shippingAddress: '321 Couture Blvd, Seattle, WA 98101' },
  { userIdx: 4, status: 'Warehouse Packed', couponCode: 'VIP30', discount: 75.00, paymentMethod: 'Apple Pay', shippingAddress: '654 Atelier Drive, Austin, TX 73301' }
];

// Order items: each order references real products
const sampleOrderItems = [
  // Order 1 (Aniket): Headphones + Hoodie + Insulated Bottle
  { orderIdx: 0, items: [{ productName: 'Sony WH-1000XM5 Wireless Headphones', qty: 1 }, { productName: 'Heavyweight French Terry Cotton Hoodie', qty: 1 }, { productName: 'Hydro Pro Insulated Steel Bottle 950ml', qty: 2 }] },
  // Order 2 (Sarah): Watch + Yoga Mat + Candle
  { orderIdx: 1, items: [{ productName: 'Apple Watch Series 9 GPS 45mm', qty: 1 }, { productName: 'High-Density Non-Slip Yoga Mat 6mm', qty: 1 }, { productName: 'Cedarwood & Wild Lavender Soy Candle', qty: 3 }] },
  // Order 3 (Marcus): Camera + Tote Bag + Face Serum
  { orderIdx: 2, items: [{ productName: 'Fujifilm X-T30 II Mirrorless Camera', qty: 1 }, { productName: 'Italian Leather Everyday Tote & Backpack', qty: 1 }, { productName: 'Organic Botanical Face Glow Serum 50ml', qty: 2 }] },
  // Order 4 (Priya): Keyboard + Mouse + Speaker
  { orderIdx: 3, items: [{ productName: 'Keychron Q1 Pro Wireless Mechanical Keyboard', qty: 1 }, { productName: 'Logitech MX Master 3S Ergonomic Mouse', qty: 1 }, { productName: 'Bose SoundLink Flex Bluetooth Speaker', qty: 1 }] },
  // Order 5 (James): Runners + Sunglasses + Dutch Oven + Serum
  { orderIdx: 4, items: [{ productName: 'Nike Air Max Retro Runners', qty: 1 }, { productName: 'Minimalist Polarized Sunglasses', qty: 2 }, { productName: 'Cast Iron Dutch Oven 5.5 Quart', qty: 1 }, { productName: 'Organic Botanical Face Glow Serum 50ml', qty: 1 }] }
];

// Cart items linked to users and products
const sampleCartItems = [
  { userIdx: 0, items: [{ productName: 'Mejuri 14k Solid Gold Hoop Earrings', qty: 1 }] },
  { userIdx: 1, items: [{ productName: 'Apple Watch Series 9 GPS 45mm', qty: 1 }, { productName: 'Ceramic Matcha Whisk & Bowl Set', qty: 2 }] },
  { userIdx: 2, items: [{ productName: 'Selvedge Denim Trucker Jacket', qty: 1 }] }
];

// Wishlist items linked to users and products
const sampleWishlistItems = [
  { userIdx: 0, productNames: ['Nike Air Max Retro Runners', 'Fujifilm X-T30 II Mirrorless Camera', 'Italian Leather Everyday Tote & Backpack'] },
  { userIdx: 1, productNames: ['Heavyweight French Terry Cotton Hoodie', 'High-Density Non-Slip Yoga Mat 6mm', 'Aromatherapy Ultrasonic Mist Diffuser'] },
  { userIdx: 2, productNames: ['Sony WH-1000XM5 Wireless Headphones', 'Merino Wool Crewneck Sweater', 'Cast Iron Dutch Oven 5.5 Quart'] },
  { userIdx: 3, productNames: ['Ceramic Pour-Over & Glass Server Set', 'Deep Tissue Muscle Massage Gun', 'Minimalist Polarized Sunglasses'] },
  { userIdx: 4, productNames: ['Scandinavian Ceramic Minimalist Vase', 'Adjustable Warm LED Desk Lamp', 'Organic Botanical Face Glow Serum 50ml'] }
];

function seedDatabase(force = false) {
  console.log('Checking database seed...');

  const productCountStmt = db.prepare('SELECT COUNT(*) as count FROM products');
  const productCount = productCountStmt.get().count;

  const userCountStmt = db.prepare('SELECT COUNT(*) as count FROM users');
  const userCount = userCountStmt.get().count;

  if (productCount > 0 && userCount > 0 && !force) {
    console.log(`Database already seeded: ${productCount} products, ${userCount} users.`);
    return;
  }

  if (force) {
    console.log('Force re-seeding database...');
    db.exec('DELETE FROM wishlist_items; DELETE FROM order_items; DELETE FROM cart_items; DELETE FROM orders; DELETE FROM products; DELETE FROM users;');
  }

  const insertUser = db.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)');
  const insertProduct = db.prepare(`
    INSERT INTO products (name, description, price, image_url, category, stock, rating, review_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOrder = db.prepare(`
    INSERT INTO orders (user_id, total, status, payment_method, shipping_address, invoice_no, discount, coupon_code)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOrderItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase)
    VALUES (?, ?, ?, ?)
  `);
  const insertCartItem = db.prepare(`
    INSERT INTO cart_items (user_id, product_id, quantity)
    VALUES (?, ?, ?)
  `);
  const insertWishlistItem = db.prepare(`
    INSERT INTO wishlist_items (user_id, product_id)
    VALUES (?, ?)
  `);

  // Helper: find product id by name
  function findProductIdByName(name) {
    const row = db.prepare('SELECT id FROM products WHERE name = ?').get(name);
    return row ? row.id : null;
  }

  db.exec('BEGIN TRANSACTION');
  try {
    // 1. Seed users
    const userIds = [];
    for (const u of sampleUsers) {
      const hash = bcrypt.hashSync(u.password, 10);
      const info = insertUser.run(u.name, u.email, hash);
      userIds.push(info.lastInsertRowid);
    }
    console.log(`Seeded ${sampleUsers.length} users.`);

    // 2. Seed products (skip if already exist)
    if (productCount === 0) {
      for (const p of sampleProducts) {
        insertProduct.run(p.name, p.description, p.price, p.image_url, p.category, p.stock, p.rating, p.review_count);
      }
      console.log(`Seeded ${sampleProducts.length} products.`);
    } else {
      console.log(`Products already present (${productCount}), skipping product seed.`);
    }

    // 3. Seed orders, order_items, cart_items, wishlist_items
    const orderIds = [];
    for (let i = 0; i < sampleOrders.length; i++) {
      const o = sampleOrders[i];
      const userId = userIds[o.userIdx];

      // Compute order total from its items
      let total = 0;
      const resolvedItems = [];
      for (const it of sampleOrderItems[i].items) {
        const productId = findProductIdByName(it.productName);
        if (!productId) continue;
        const product = db.prepare('SELECT price FROM products WHERE id = ?').get(productId);
        const lineTotal = product.price * it.qty;
        total += lineTotal;
        resolvedItems.push({ productId, qty: it.qty, price: product.price });
      }
      total = Math.round((total - o.discount) * 100) / 100;
      if (total < 0) total = 0;

      const invoiceNo = `FA-${String(i + 1).padStart(6, '0')}`;
      const orderInfo = insertOrder.run(userId, total, o.status, o.paymentMethod, o.shippingAddress, invoiceNo, o.discount, o.couponCode);
      const orderId = orderInfo.lastInsertRowid;
      orderIds.push(orderId);

      for (const it of resolvedItems) {
        insertOrderItem.run(orderId, it.productId, it.qty, it.price);
      }
    }
    console.log(`Seeded ${sampleOrders.length} orders with items.`);

    // 4. Seed cart items
    let cartCount = 0;
    for (const c of sampleCartItems) {
      const userId = userIds[c.userIdx];
      for (const it of c.items) {
        const productId = findProductIdByName(it.productName);
        if (!productId) continue;
        insertCartItem.run(userId, productId, it.qty);
        cartCount++;
      }
    }
    console.log(`Seeded ${cartCount} cart items.`);

    // 5. Seed wishlist items
    let wishCount = 0;
    for (const w of sampleWishlistItems) {
      const userId = userIds[w.userIdx];
      for (const name of w.productNames) {
        const productId = findProductIdByName(name);
        if (!productId) continue;
        try {
          insertWishlistItem.run(userId, productId);
          wishCount++;
        } catch (e) {
          // UNIQUE constraint — already wishlisted, ignore
        }
      }
    }
    console.log(`Seeded ${wishCount} wishlist items.`);

    db.exec('COMMIT');
    console.log('Database seeded successfully across all tables!');
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('Failed to seed:', err);
    throw err;
  }
}

// Run if called directly
if (require.main === module) {
  const force = process.argv.includes('--force');
  seedDatabase(force);
}

module.exports = { seedDatabase, sampleProducts, sampleUsers, sampleOrders, sampleOrderItems, sampleCartItems, sampleWishlistItems };
