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

function seedDatabase(force = false) {
  console.log('Checking database seed...');

  const countStmt = db.prepare('SELECT COUNT(*) as count FROM products');
  const { count } = countStmt.get();

  if (count > 0 && !force) {
    console.log(`Database already has ${count} products.`);
    return;
  }

  if (force) {
    console.log('Force re-seeding database...');
    db.exec('DELETE FROM order_items; DELETE FROM cart_items; DELETE FROM products;');
  }

  const insertStmt = db.prepare(`
    INSERT INTO products (name, description, price, image_url, category, stock, rating, review_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN TRANSACTION');
  try {
    for (const p of sampleProducts) {
      insertStmt.run(p.name, p.description, p.price, p.image_url, p.category, p.stock, p.rating, p.review_count);
    }
    db.exec('COMMIT');
    console.log(`Successfully seeded ${sampleProducts.length} high-quality products!`);
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('Failed to seed:', err);
  }
}

// Run if called directly
if (require.main === module) {
  const force = process.argv.includes('--force');
  seedDatabase(force);
}

module.exports = { seedDatabase, sampleProducts };
