document.addEventListener('DOMContentLoaded', () => {
  renderNavbar();
  renderFooter();
  updateCartBadge();
});

function renderNavbar() {
  const header = document.getElementById('app-header');
  if (!header) return;

  const user = getUser();
  const currentPath = window.location.pathname;

  header.innerHTML = `
    <div class="nav-container">
      <a href="/" class="logo" aria-label="FashionArena Home">
        <div class="logo-icon-box">🛍️</div>
        <span>FashionArena</span>
        <span class="logo-badge">Pro</span>
      </a>
      <nav class="nav-links">
        <a href="/" class="${currentPath === '/' || currentPath === '/index.html' ? 'active-link' : ''}">
          Catalog
        </a>
        ${user ? `
          <a href="/?category=Wishlist" id="nav-wishlist">
            ❤️ Wishlist
          </a>
          <div class="cart-link-wrapper">
            <a href="/cart.html" class="${currentPath.includes('cart') ? 'active-link' : ''}">Cart</a>
            <span class="cart-badge" id="cart-count" style="display:none;">0</span>
          </div>
          <a href="/orders.html" class="${currentPath.includes('orders') ? 'active-link' : ''}">My Orders</a>
          <div class="nav-user-chip">
            <span class="nav-user-avatar">${(user.name || 'U').charAt(0).toUpperCase()}</span>
            <span>${user.name || 'Member'}</span>
          </div>
          <button onclick="logout(); return false;" class="btn btn-sm btn-secondary" style="cursor:pointer;">Logout</button>
        ` : `
          <a href="/login.html" class="btn btn-sm ${currentPath.includes('login') ? 'btn-primary' : 'btn-secondary'}">Sign In</a>
          <a href="/register.html" class="btn btn-sm ${currentPath.includes('register') ? 'btn-secondary' : ''}">Get Started</a>
        `}
      </nav>
    </div>
  `;
}

function renderFooter() {
  const footer = document.getElementById('app-footer') || document.querySelector('footer');
  if (!footer) return;

  footer.innerHTML = `
    <div class="footer-container">
      <div class="footer-col">
        <div class="logo" style="margin-bottom: 0.85rem;">
          <div class="logo-icon-box" style="width: 28px; height: 28px; font-size: 0.95rem;">🛍️</div>
          <span>FashionArena</span>
          <span class="logo-badge">Pro</span>
        </div>
        <p style="color: var(--text-muted); font-size: 0.9rem; line-height: 1.6; margin-bottom: 1.25rem;">
          The next-generation marketplace pairing sustainable craftsmanship, precision electronics, and everyday luxury essentials.
        </p>
        <div style="font-size: 0.85rem; color: var(--text-light);">
          📍 Global Distribution Centers • San Francisco, London & Tokyo
        </div>
      </div>

      <div class="footer-col">
        <h4>Curated Catalog</h4>
        <div class="footer-links">
          <a href="/?category=Electronics">Cutting-Edge Electronics</a>
          <a href="/?category=Clothing">Tailored Apparel & Fabrics</a>
          <a href="/?category=Home%20%26%20Kitchen">Artisan Home & Living</a>
          <a href="/?category=Wishlist">Saved Wishlist</a>
        </div>
      </div>

      <div class="footer-col">
        <h4>Customer Care</h4>
        <div class="footer-links">
          <a href="/orders.html">Order Status & Tracking</a>
          <a href="/cart.html">Shopping Bag & Checkout</a>
          <a href="#" onclick="showToast('Free 30-day hassle-free return policy on all unworn items.'); return false;">Returns Policy</a>
          <a href="#" onclick="showToast('All products covered under 2-year warranty.'); return false;">Warranty & Service</a>
        </div>
      </div>

      <div class="footer-col">
        <h4>Stay in the Loop</h4>
        <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 0.85rem;">
          Receive private invitations to private capsule drops and member discounts.
        </p>
        <form onsubmit="event.preventDefault(); showToast('Subscribed to private newsletter!'); this.reset();" style="display:flex; gap:0.4rem;">
          <input type="email" required placeholder="Enter your email" style="padding:0.55rem 0.85rem; border:1px solid var(--border); border-radius:var(--radius-full); font-size:0.85rem; flex:1; outline:none;">
          <button type="submit" class="btn btn-sm">Join</button>
        </form>
      </div>
    </div>

    <div class="footer-bottom">
      <div>&copy; 2026 FashionArena Inc. All rights reserved. CodeAlpha Full Stack Task 1.</div>
      <div class="payment-chips">
        <span class="payment-chip">🔒 256-Bit SSL</span>
        <span class="payment-chip">VISA</span>
        <span class="payment-chip">Mastercard</span>
        <span class="payment-chip">Apple Pay</span>
        <span class="payment-chip">PayPal</span>
      </div>
    </div>
  `;
}

async function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (!badge) return;

  const user = getUser();
  if (!user) {
    badge.style.display = 'none';
    return;
  }

  try {
    const items = await apiFetch('/cart');
    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
    if (totalCount > 0) {
      badge.textContent = totalCount;
      badge.style.display = 'inline-flex';
    } else {
      badge.style.display = 'none';
    }
  } catch {
    badge.style.display = 'none';
  }
}

function logout() {
  removeToken();
  showToast('Logged out successfully');
  window.location.href = '/';
}

function requireAuth() {
  const user = getUser();
  if (!user) {
    showToast('Please log in to continue', 'error');
    setTimeout(() => {
      window.location.href = '/login.html';
    }, 1000);
    return false;
  }
  return true;
}
