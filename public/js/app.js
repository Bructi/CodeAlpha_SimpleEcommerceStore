document.addEventListener('DOMContentLoaded', () => {
  renderNavbar();
  updateCartBadge();
});

function renderNavbar() {
  const header = document.getElementById('app-header');
  if (!header) return;

  const user = getUser();

  header.innerHTML = `
    <div class="nav-container">
      <a href="/" class="logo">
        🛍️ FashionArena <span class="logo-badge">Pro</span>
      </a>
      <nav class="nav-links">
        <a href="/">Catalog</a>
        ${user ? `
          <a href="/?category=Wishlist" id="nav-wishlist">❤️ Wishlist</a>
          <div class="cart-link-wrapper">
            <a href="/cart.html">Cart</a>
            <span class="cart-badge" id="cart-count" style="display:none;">0</span>
          </div>
          <a href="/orders.html">My Orders</a>
          <span style="color: var(--text-muted); font-size: 0.9rem; font-weight: 500;">👤 ${user.name}</span>
          <a href="#" onclick="logout(); return false;" class="btn btn-sm btn-secondary">Logout</a>
        ` : `
          <a href="/login.html" class="btn btn-sm">Login</a>
          <a href="/register.html" class="btn btn-sm btn-secondary">Register</a>
        `}
      </nav>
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
