# CodeAlpha - Simple E-commerce Store (Task 1)

This project is built for the **CodeAlpha Full Stack Development Internship (Task 1)**. It is a fully functional, responsive e-commerce web application with product catalog browsing, search/filtering, product details, user authentication (JWT + bcrypt), shopping cart management, stock tracking, order processing, and order history.

---

## Tech Stack

- **Frontend:** HTML5, CSS3 (Modern Flexbox/Grid, CSS Variables, Responsive), Vanilla JavaScript (ES6+)
- **Backend:** Node.js, Express.js
- **Database:** SQLite (`node:sqlite` built-in driver in Node v24)
- **Authentication:** JSON Web Tokens (JWT), bcryptjs for password hashing

---

## Features Implemented

1. **User Registration & Login:** Secure password hashing with bcrypt and token-based authentication (JWT).
2. **Product Catalog & Search:** Browse products categorized into Electronics, Clothing, and Home & Kitchen, with live keyword search and category filtering.
3. **Product Details Page:** Detailed view with stock availability indicator, quantity selector, and specifications.
4. **Shopping Cart:** Add, update quantity, remove items, live subtotal calculations, and badge counter.
5. **Order Processing & History:** Secure checkout with stock validation, automatic inventory decrement, order creation, and order history tracking.

---

## Project Structure

```
CodeAlpha_SimpleEcommerceStore/
├── server.js                  # Express server entry point
├── package.json               # Dependencies & scripts
├── seed.js                    # Database seeder (12 sample products)
├── .env                       # Environment configuration
├── config/
│   └── db.js                  # SQLite database connection & schema
├── middleware/
│   └── auth.js                # JWT verification middleware
├── routes/
│   ├── auth.js                # Register, Login, Me endpoints
│   ├── products.js            # Product listings & detail endpoints
│   ├── cart.js                # Cart management endpoints
│   └── orders.js              # Order placement & history endpoints
└── public/
    ├── index.html             # Home / Product catalog
    ├── product.html           # Product details
    ├── cart.html              # Shopping cart & checkout
    ├── orders.html            # Order history
    ├── login.html             # User login
    ├── register.html          # User registration
    ├── css/
    │   └── style.css          # Global styling
    └── js/
        ├── api.js             # API wrapper & helpers
        ├── app.js             # Navbar & shared state
        ├── products.js        # Catalog & filter logic
        ├── product-detail.js  # Product detail logic
        ├── cart.js            # Cart & checkout logic
        ├── auth.js            # Form handling for auth
        └── orders.js          # Order history logic
```

---

## How to Run

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Seed the Database:** (Optional — seeds automatically on first run)
   ```bash
   npm run seed
   ```

3. **Start the Server:**
   ```bash
   npm start
   ```
   *For development with live reload:*
   ```bash
   npm run dev
   ```

4. **Open in Browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

---

## Internship Guidelines Met

- **Repository Name:** `CodeAlpha_SimpleEcommerceStore`
- **Features:** Shopping cart, Product details page, Order processing, User registration/login, Database for storing products, users, and orders.
