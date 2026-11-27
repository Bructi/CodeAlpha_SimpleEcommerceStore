# FashionArena Pro — Modern Full-Stack E-Commerce Store

[![Node.js](https://img.shields.io/badge/Node.js-v24.x-339933?logo=node.js)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-v4.21-000000?logo=express)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-node:sqlite-003B57?logo=sqlite)](https://sqlite.org/)
[![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20bcryptjs-blue)](https://jwt.io/)

> **CodeAlpha Full Stack Development Internship — Task 1**  
> A production-grade, responsive e-commerce web platform engineered with vanilla ES6+ JavaScript, Node.js, Express, and high-performance native SQLite (`node:sqlite`). Styled using a custom design system inspired by **Shopify**, **Stripe**, **Apple**, and **Nike** via the `awesome-design-md` specification.

---

## 🌟 Highlights & Key Features

### 🛍️ 1. Editorial Catalog & Advanced Filtering

- **Curated Multi-Category Catalog**: 24 meticulously seeded products across **Electronics**, **Tailored Apparel & Clothing**, and **Artisan Home Goods**.
- **Instant Search with Keyboard Shortcut**: Debounced live keyword search with clear button and quick-focus hotkey (`Ctrl + K` / `⌘K`).
- **Interactive Sorter**: Real-time client-side sorting by _Featured Collection_, _Price: Low to High_, _Price: High to Low_, _Top Customer Rated_, and _Alphabetical (A–Z)_.
- **Dynamic Stock & Rating Tags**: Visual live inventory indicator (`In Stock`, `Only X left`, `Sold Out`) and verified star ratings with review counts.
- **Micro-Interaction Feedback**: Hover card elevation with glow shadows and instant _"✓ Added to Bag!"_ button feedback state.

### ❤️ 2. Saved Wishlist Engine

- **One-Click Wishlist Toggle**: Floating heart button on cards and detail pages with micro-bounce animations.
- **Dedicated Wishlist View**: Filter catalog directly by saved wishlist items, persisted in SQLite for authenticated users.

### 🔍 3. Luxury Product Detail Experience

- **Interactive Breadcrumb Navigation**: Seamless trail (`Home > Catalog > Category > Product`).
- **VIP Dispatch Countdown**: Real-time timer badge calculating remaining hours for same-day priority dispatch (`Order within 3h 24m`).
- **Size & Colorway Selectors**: Interactive size chips (`XS`, `S`, `M`, `L`, `XL`) with Size Guide modal trigger, and luxury colorway swatches (`Onyx Black`, `Camel Tan`, `Sage Slate`, `Ivory Cream`).
- **Quantity Stepper**: Stepper controls (`-` and `+`) bound to live inventory constraints.
- **Direct Purchase Options**: Dual CTA buttons for _"Add to Shopping Bag"_ and _"⚡ Buy Now"_ (instant checkout shortcut).
- **Expandable Feature Accordions**: Collapsible sections for _Specifications & Materials_, _VIP Courier & 30-Day Returns_, and _2-Year Hardware Warranty_.

### 🛒 4. Shopping Bag & Checkout Flow

- **Free Courier Threshold Tracker**: Dynamic progress bar calculating progress toward complimentary VIP Express Courier ($100 threshold).
- **Interactive Steppers & Live Subtotal**: Modify quantities or remove items with automatic live tax (5%) and discount recalculations.
- **1-Click Promo Voucher Engine**: Instant voucher validation supporting:
  - `FASHION20` — 20% off entire order
  - `ARENA15` — 15% off entire order
  - `VIP30` — 30% off entire order
  - `WELCOME10` — Flat $10 welcome discount
  - Includes **1-Click Quick Apply** buttons directly on the cart page.
- **Multi-Step Checkout Modal**: Collects customer shipping address and payment method (Credit/Debit Card, Apple Pay/UPI, Cash on Delivery).
- **Live Real-Time Delivery Simulator**: Interactive progress animation simulating order lifecycle:
  `Payment Confirmed 💳` ➔ `Fulfillment Center Packed 📦` ➔ `Out for Delivery 🚚` ➔ `Delivered Successfully 🎉`

### 📄 5. Official Tax Invoices & Receipt Printing

- **Order History Dashboard**: View previous orders with status pills (`Delivered`, `Processing`, `Shipped`).
- **Tax Invoice Modal**: Complete official invoice with itemized breakdown, tax details, discount voucher records, and customer details.
- **Print-Optimized A4 Stylesheet**: Dedicated `@media print` rules hide UI chrome and render a clean, standard tax invoice ready for PDF saving or physical printing.

### 🔐 6. Authentication & Security

- **JWT Authentication**: JSON Web Tokens with persistent sessions via `localStorage` and `Authorization: Bearer <token>` headers.
- **Password Security**: Strong salt hashing with `bcryptjs` (10 rounds).
- **1-Click Demo Fill**: Dedicated demo credentials button on the login screen (`demo@example.com` / `password123`) for evaluation.
- **Password Reveal Toggle**: Convenient show/hide toggle for password fields.

---

## 🎨 Design System (`awesome-design-md`)

The interface was refined following the curated design guidelines of industry-leading brands:

| Component         | Design Source    | Implementation Details                                                                                                                                                         |
| :---------------- | :--------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Typography**    | Apple & Stripe   | **Plus Jakarta Sans** with negative tracking on headings (`-0.035em`) for modern luxury tech feel, and **JetBrains Mono** for tabular numbers (`tnum`) in prices and invoices. |
| **Color System**  | Stripe & Shopify | Electric sapphire primary (`#4f46e5`), high-contrast slate ink (`#090d16`), soft surfaces (`#f8fafc`), and crisp hairlines (`#e2e8f0`).                                        |
| **Navbar**        | Apple            | Sticky glassmorphic bar (`backdrop-filter: blur(18px)`) with brand logo icon box and floating cart counter.                                                                    |
| **Cards & Pills** | Nike & Shopify   | Pill category buttons, rounded stock capsules, image zoom on hover (`1.05x`), and micro-elevations.                                                                            |

---

## 📸 Screenshots Showcase

| 1. Homepage & Curated Catalog | 2. Product Details & Swatches |
| :---------------------------: | :---------------------------: |
|     ![Homepage](ss-1.png)     | ![Product Details](ss-2.png)  |

|    3. Shopping Bag & Checkout    |       4. Real-Time Delivery Tracker        |
| :------------------------------: | :----------------------------------------: |
| ![Cart & Promo Engine](ss-3.png) | ![Order Simulation](ss-6-receipt-main.png) |

|     5. User Registration      | 6. User Login with 1-Click Demo |
| :---------------------------: | :-----------------------------: |
| ![Registration](ss-4-reg.png) | ![Login Screen](ss-5-login.png) |

---

## 🛠️ Tech Stack & Architecture

```
CodeAlpha_SimpleEcommerceStore/
├── server.js                  # Express server entry point & static file routing
├── package.json               # Dependencies & project scripts
├── seed.js                    # Database seeder (24 products, 5 test users)
├── .env                       # Environment configuration (PORT, JWT_SECRET)
├── config/
│   └── db.js                  # SQLite database connection (node:sqlite) & schema
├── middleware/
│   └── auth.js                # JWT token verification middleware
├── routes/
│   ├── auth.js                # Register, Login, Me endpoints
│   ├── products.js            # Product listings, details & categories
│   ├── cart.js                # Cart items CRUD endpoints
│   ├── orders.js              # Order placement, history, coupon validation & receipts
│   └── wishlist.js            # User wishlist persistence & toggling
└── public/
    ├── index.html             # Homepage, hero showcase & product grid
    ├── product.html           # Product details, countdown timer, swatches & tabs
    ├── cart.html              # Shopping bag, coupon engine & checkout modal
    ├── orders.html            # Order history & printable tax invoices
    ├── login.html             # Member login with 1-click demo fill
    ├── register.html          # New member registration
    ├── css/
    │   └── style.css          # Unified awesome-design-md design system (45KB)
    └── js/
        ├── api.js             # API wrapper & token handler
        ├── app.js             # Navbar, footer & cart badge state
        ├── products.js        # Catalog search, filter pills & sorter
        ├── product-detail.js  # Product detail, swatches & countdown timer
        ├── cart.js            # Cart calculations, coupons & delivery simulator
        ├── orders.js          # Order history & receipt modal
        └── auth.js            # Authentication form logic
```

### Backend & Database

- **Runtime**: Node.js (v24 LTS)
- **Framework**: Express.js 4.x
- **Database**: SQLite via built-in `node:sqlite` driver (WAL mode enabled for optimal concurrency).
- **Authentication**: `jsonwebtoken` (JWT) + `bcryptjs` password hashing.

### Frontend

- **Markup**: Semantic HTML5 (WAI-ARIA accessible).
- **Styling**: CSS3 with custom properties (CSS variables), modern Flexbox/Grid, and media queries.
- **Scripting**: Vanilla JavaScript (ES6+ async/await, modular separation). Zero heavy frontend framework overhead.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) version **24.x or higher** installed.

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/<your-username>/CodeAlpha_SimpleEcommerceStore.git
   cd CodeAlpha_SimpleEcommerceStore
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Initialize & Seed Database:**
   _(Database automatically initializes on startup if empty, or run manually)_:

   ```bash
   npm run seed
   ```

4. **Start the Application:**

   ```bash
   npm start
   ```

   _For development with live reload:_

   ```bash
   npm run dev
   ```

5. **Open in Browser:**
   Navigate to **[http://localhost:3000](http://localhost:3000)**

---

## 🔑 Demo Account Credentials

For evaluation and testing, you can use the pre-seeded account or click the **"Quick Fill ⚡"** button on the login page:

| Field        | Demo Credential    |
| :----------- | :----------------- |
| **Email**    | `demo@example.com` |
| **Password** | `password123`      |

---

## 📡 REST API Reference

### Authentication (`/api/auth`)

- `POST /api/auth/register` — Register a new account (`{ name, email, password }`).
- `POST /api/auth/login` — Sign in and receive JWT token (`{ email, password }`).
- `GET /api/auth/me` — Retrieve authenticated user profile _(Requires JWT)_.

### Products (`/api/products`)

- `GET /api/products` — Retrieve products with optional query filters (`?category=...&search=...`).
- `GET /api/products/:id` — Retrieve detailed product information.
- `GET /api/products/meta/categories` — Get unique product category list.

### Shopping Cart (`/api/cart`) _(Requires JWT)_

- `GET /api/cart` — Get all items in current user's bag.
- `POST /api/cart` — Add product to bag (`{ productId, quantity }`).
- `PUT /api/cart/:id` — Update item quantity (`{ quantity }`).
- `DELETE /api/cart/:id` — Remove item from bag.

### Orders & Checkout (`/api/orders`) _(Requires JWT)_

- `GET /api/orders` — List user's past orders with nested item summaries.
- `POST /api/orders` — Finalize checkout, deduct stock, and record order (`{ paymentMethod, shippingAddress, couponCode }`).
- `POST /api/orders/validate-coupon` — Validate promotional discount codes (`{ code, subtotal }`).
- `GET /api/orders/:id/receipt` — Retrieve official tax invoice and receipt data.
- `PATCH /api/orders/:id/status` — Update order delivery status.

### Wishlist (`/api/wishlist`) _(Requires JWT)_

- `GET /api/wishlist` — Get user's saved wishlist products.
- `GET /api/wishlist/ids` — Get array of saved product IDs.
- `POST /api/wishlist/toggle` — Add or remove product from wishlist (`{ productId }`).

---

## ✅ Internship Evaluation Criteria Met

- [x] **Repository Name:** `CodeAlpha_SimpleEcommerceStore`
- [x] **Product Catalog:** Comprehensive catalog browsing with category tabs and search.
- [x] **Product Details Page:** Dedicated page with stock indicators, quantity selectors, specifications, and swatches.
- [x] **Shopping Cart:** Add, update quantity, remove items, live badge counter, and subtotal calculations.
- [x] **User Authentication:** Secure JWT-based registration and login with bcrypt password hashing.
- [x] **Order Processing & Database:** Complete order placement, stock tracking, order history, and SQLite persistence.
- [x] **Responsive Design:** Mobile-friendly layouts tested across viewport breakpoints.
- [x] **Design Polish:** Elevated with modern design tokens following `awesome-design-md`.

---

## 📄 License

This project is licensed under the [ISC License](LICENSE). Built for educational demonstration and internship submission for **CodeAlpha**.
