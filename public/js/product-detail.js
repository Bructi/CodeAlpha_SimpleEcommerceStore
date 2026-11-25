let selectedSize = 'M';
let selectedColor = 'Onyx Black';
let isProductSaved = false;

document.addEventListener('DOMContentLoaded', () => {
  loadProductDetail();
});

async function loadProductDetail() {
  const container = document.getElementById('product-detail-content');
  if (!container) return;

  const urlParams = new URLSearchParams(window.location.search);
  const productId = parseInt(urlParams.get('id'), 10);

  if (!productId) {
    container.innerHTML = '<p style="text-align: center; color: var(--danger);">No product specified.</p>';
    return;
  }

  try {
    const product = await apiFetch(`/products/${productId}`);
    const inStock = product.stock > 0;

    // Check wishlist status
    const user = getUser();
    if (user) {
      try {
        const wishIds = await apiFetch('/wishlist/ids');
        isProductSaved = wishIds.includes(productId);
      } catch (e) {
        console.log('Wishlist status check:', e);
      }
    }

    container.innerHTML = `
      <div class="product-detail-container">
        <div style="position: relative;">
          <img src="${product.image_url}" alt="${product.name}" class="detail-img" onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';">
          <button class="wishlist-btn ${isProductSaved ? 'active' : ''}" style="top:16px; right:16px; width:44px; height:44px; font-size:1.35rem;" id="detail-wish-btn" onclick="toggleDetailWishlist(${product.id})">
            ${isProductSaved ? '❤️' : '🤍'}
          </button>
        </div>
        <div class="detail-info">
          <span class="detail-category">${product.category}</span>
          <h1 class="detail-title">${product.name}</h1>

          <div style="display:flex; align-items:center; gap:1rem; margin-bottom:1rem;">
            <div class="detail-price" style="margin-bottom:0;">$${product.price.toFixed(2)}</div>
            <div class="product-rating" style="font-size:1rem; padding:0.25rem 0.65rem; background:#f8fafc; border:1px solid #e2e8f0; border-radius:var(--radius-full);">
              ★ ${product.rating || 4.8} <span class="product-rating-count">(${product.review_count || 120} reviews)</span>
            </div>
          </div>

          <!-- Fast Dispatch Guarantee Badge -->
          <div class="fast-delivery-badge">
            <span>⚡</span>
            <div>
              <strong>VIP Next-Day Dispatch:</strong> Order within <span id="countdown-timer" style="font-weight:700;">3h 24m</span> for express dispatch.
            </div>
          </div>

          <div>
            <span class="stock-badge ${inStock ? 'in-stock' : 'out-stock'}">
              ${inStock ? `● In Stock (${product.stock} units ready to ship)` : 'Out of Stock'}
            </span>
          </div>

          <p class="detail-desc">${product.description}</p>

          <!-- Interactive Size Selector -->
          <div class="swatch-group">
            <div class="swatch-title">
              <span>Select Size: <strong id="selected-size-label">${selectedSize}</strong></span>
              <a href="#" onclick="alert('Standard US/EU Sizing applies. Regular tailored fit.'); return false;" style="font-size:0.8rem; color:var(--primary); font-weight:600;">Size Guide</a>
            </div>
            <div class="size-chips">
              ${['XS', 'S', 'M', 'L', 'XL'].map(size => `
                <button type="button" class="size-chip ${size === selectedSize ? 'selected' : ''}" onclick="selectSize('${size}')">${size}</button>
              `).join('')}
            </div>
          </div>

          <!-- Interactive Luxury Color Swatches -->
          <div class="swatch-group">
            <div class="swatch-title">
              <span>Colorway: <strong id="selected-color-label">${selectedColor}</strong></span>
            </div>
            <div class="color-swatches">
              <div class="color-dot selected" style="background:#111827;" title="Onyx Black" onclick="selectColor('Onyx Black', this)"></div>
              <div class="color-dot" style="background:#b45309;" title="Camel Tan" onclick="selectColor('Camel Tan', this)"></div>
              <div class="color-dot" style="background:#475569;" title="Sage Slate" onclick="selectColor('Sage Slate', this)"></div>
              <div class="color-dot" style="background:#f1f5f9; border-color:#cbd5e1;" title="Ivory Cream" onclick="selectColor('Ivory Cream', this)"></div>
            </div>
          </div>

          ${inStock ? `
            <div class="quantity-control">
              <label for="detail-qty">Quantity:</label>
              <input type="number" id="detail-qty" class="qty-input" value="1" min="1" max="${product.stock}">
              <span style="font-size:0.85rem; color:var(--text-muted);">(Max ${product.stock})</span>
            </div>
            <div style="display:flex; gap:1rem;">
              <button class="btn" style="flex:1; padding:1.1rem; font-size:1.05rem;" onclick="addToCartDetail(${product.id}, ${product.stock})">
                🛍️ Add to Shopping Bag
              </button>
              <button class="btn btn-secondary" style="padding:1.1rem 1.4rem;" onclick="toggleDetailWishlist(${product.id})">
                <span id="wish-btn-text">${isProductSaved ? '❤️ Saved' : '🤍 Wishlist'}</span>
              </button>
            </div>
          ` : `
            <button class="btn btn-secondary" style="width:100%; cursor: not-allowed; padding:1.1rem;" disabled>
              Out of Stock
            </button>
          `}
        </div>
      </div>
    `;

    startDeliveryCountdown();
  } catch (err) {
    container.innerHTML = `<p style="text-align:center; color: var(--danger);">Failed to load product: ${err.message}</p>`;
  }
}

function selectSize(size) {
  selectedSize = size;
  document.querySelectorAll('.size-chip').forEach(el => {
    el.classList.toggle('selected', el.textContent.trim() === size);
  });
  const label = document.getElementById('selected-size-label');
  if (label) label.textContent = size;
}

function selectColor(color, el) {
  selectedColor = color;
  document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('selected'));
  el.classList.add('selected');
  const label = document.getElementById('selected-color-label');
  if (label) label.textContent = color;
}

function startDeliveryCountdown() {
  const el = document.getElementById('countdown-timer');
  if (!el) return;

  let totalSeconds = 3 * 3600 + 48 * 60 + 20;
  setInterval(() => {
    if (totalSeconds <= 0) totalSeconds = 4 * 3600;
    totalSeconds--;
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    el.textContent = `${h}h ${m}m ${s}s`;
  }, 1000);
}

async function toggleDetailWishlist(productId) {
  const user = getUser();
  if (!user) {
    showToast('Please login to save items to your wishlist', 'error');
    setTimeout(() => { window.location.href = '/login.html'; }, 1000);
    return;
  }

  try {
    const res = await apiFetch('/wishlist/toggle', {
      method: 'POST',
      body: { productId }
    });

    isProductSaved = res.wishlisted;
    showToast(res.message);

    const iconBtn = document.getElementById('detail-wish-btn');
    if (iconBtn) {
      iconBtn.classList.toggle('active', isProductSaved);
      iconBtn.textContent = isProductSaved ? '❤️' : '🤍';
    }

    const textBtn = document.getElementById('wish-btn-text');
    if (textBtn) {
      textBtn.textContent = isProductSaved ? '❤️ Saved' : '🤍 Wishlist';
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function addToCartDetail(productId, maxStock) {
  const user = getUser();
  if (!user) {
    showToast('Please login to add items to your cart', 'error');
    setTimeout(() => {
      window.location.href = '/login.html';
    }, 1200);
    return;
  }

  const qtyInput = document.getElementById('detail-qty');
  const qty = parseInt(qtyInput ? qtyInput.value : 1, 10);

  if (isNaN(qty) || qty < 1) {
    showToast('Please enter a valid quantity', 'error');
    return;
  }

  if (qty > maxStock) {
    showToast(`Only ${maxStock} items available in stock`, 'error');
    return;
  }

  try {
    await apiFetch('/cart', {
      method: 'POST',
      body: { productId, quantity: qty }
    });
    showToast(`Added ${qty} item(s) (${selectedSize} / ${selectedColor}) to cart!`);
    updateCartBadge();
  } catch (err) {
    showToast(err.message, 'error');
  }
}
