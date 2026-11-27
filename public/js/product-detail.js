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
    container.innerHTML = `
      <div style="text-align: center; padding: 4rem; background: var(--bg-card); border-radius: var(--radius-lg); border: 1px solid var(--border);">
        <div style="font-size:3rem; margin-bottom:1rem;">⚠️</div>
        <h3 style="font-size: 1.4rem; font-weight:800; margin-bottom:0.5rem;">No product specified</h3>
        <p style="color:var(--text-muted); margin-bottom:1.5rem;">Please select a valid item from our catalog.</p>
        <a href="/" class="btn">Return to Catalog</a>
      </div>
    `;
    return;
  }

  try {
    const product = await apiFetch(`/products/${productId}`);
    const inStock = product.stock > 0;
    const msrpPrice = (product.price * 1.25).toFixed(2);

    // Update breadcrumb
    const bcCat = document.getElementById('breadcrumb-category');
    if (bcCat) {
      bcCat.innerHTML = `<a href="/?category=${encodeURIComponent(product.category)}">${product.category}</a> <span class="breadcrumb-separator">/</span> <span style="color:var(--text-main); font-weight:700;">${product.name}</span>`;
    }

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
        <!-- Product Image Preview with Luxury Frame -->
        <div class="detail-img-container">
          <img src="${product.image_url}" alt="${product.name}" class="detail-img" onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';">
          <button class="wishlist-btn ${isProductSaved ? 'active' : ''}" style="top:18px; right:18px; width:44px; height:44px; font-size:1.35rem;" id="detail-wish-btn" onclick="toggleDetailWishlist(${product.id})" title="${isProductSaved ? 'Remove from Wishlist' : 'Save to Wishlist'}">
            ${isProductSaved ? '❤️' : '🤍'}
          </button>
        </div>

        <!-- Product Information & Purchasing Controls -->
        <div class="detail-info">
          <span class="detail-category">${product.category}</span>
          <h1 class="detail-title">${product.name}</h1>

          <div style="display:flex; align-items:center; gap:1.25rem; margin-bottom:1.25rem; flex-wrap:wrap;">
            <div class="detail-price-row" style="margin-bottom:0;">
              <span class="detail-price">$${product.price.toFixed(2)}</span>
              <span class="detail-price-msrp">$${msrpPrice}</span>
            </div>
            <div class="product-rating" style="padding:0.3rem 0.75rem; background:var(--bg-subtle); border:1px solid var(--border); border-radius:var(--radius-full);">
              <span style="color:#d97706;">★</span>
              <span>${product.rating || 4.8}</span>
              <span class="product-rating-count">(${product.review_count || 120} verified reviews)</span>
            </div>
          </div>

          <!-- Fast Dispatch Guarantee Badge -->
          <div class="fast-delivery-badge">
            <span>⚡</span>
            <div>
              <strong>VIP Next-Day Dispatch:</strong> Order within <span id="countdown-timer" style="font-weight:700; font-family:var(--font-mono);">3h 24m 10s</span> for priority handling.
            </div>
          </div>

          <div style="margin-bottom: 1.25rem;">
            <span class="stock-badge ${inStock ? 'in-stock' : 'out-stock'}">
              <span class="stock-dot ${inStock ? '' : 'out'}"></span>
              ${inStock ? `In Stock (${product.stock} units ready to ship)` : 'Currently Out of Stock'}
            </span>
          </div>

          <p class="detail-desc">${product.description}</p>

          <!-- Interactive Size Selector -->
          <div class="swatch-group">
            <div class="swatch-title">
              <span>Select Size: <strong id="selected-size-label" style="color:var(--primary);">${selectedSize}</strong></span>
              <a href="#" onclick="alert('Standard US/EU Sizing applies. Regular tailored fit with comfort drape.'); return false;" style="font-size:0.82rem; color:var(--primary); font-weight:600;">Size Guide & Measurements ↗</a>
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
              <span>Colorway: <strong id="selected-color-label" style="color:var(--primary);">${selectedColor}</strong></span>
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
              <div style="display:flex; align-items:center; gap:0.4rem;">
                <button type="button" class="qty-btn" onclick="stepQty(-1, ${product.stock})">-</button>
                <input type="number" id="detail-qty" class="qty-input" value="1" min="1" max="${product.stock}" readonly>
                <button type="button" class="qty-btn" onclick="stepQty(1, ${product.stock})">+</button>
              </div>
              <span style="font-size:0.85rem; color:var(--text-muted);">(Max ${product.stock})</span>
            </div>

            <div style="display:flex; gap:1rem; flex-wrap:wrap; margin-bottom:1.5rem;">
              <button class="btn btn-lg" style="flex:1.5; min-width:200px;" id="detail-add-btn" onclick="addToCartDetail(${product.id}, ${product.stock})">
                🛍️ Add to Shopping Bag
              </button>
              <button class="btn btn-lg btn-success" style="flex:1; min-width:160px;" onclick="quickBuyNow(${product.id}, ${product.stock})">
                ⚡ Buy Now
              </button>
            </div>
          ` : `
            <button class="btn btn-secondary btn-lg" style="width:100%; cursor: not-allowed; opacity:0.6; margin-bottom:1.5rem;" disabled>
              Out of Stock — Join Waitlist
            </button>
          `}

          <!-- Product Feature Accordions -->
          <div class="product-accordion">
            <div class="accordion-item">
              <div class="accordion-header" onclick="toggleAccordion(this)">
                <span>📋 Premium Specifications & Materials</span>
                <span>+</span>
              </div>
              <div class="accordion-body">
                Crafted according to the highest industry standards. Engineered for lasting durability, ergonomic balance, and effortless everyday performance. 100% verified authentic manufacture.
              </div>
            </div>

            <div class="accordion-item">
              <div class="accordion-header" onclick="toggleAccordion(this)">
                <span>🚀 Complimentary VIP Courier & Easy 30-Day Returns</span>
                <span>+</span>
              </div>
              <div class="accordion-body" style="display:none;">
                Orders over $100 automatically qualify for Free VIP Express courier with door-to-door tracking. Unworn or unopened items can be returned within 30 days for a full refund.
              </div>
            </div>

            <div class="accordion-item">
              <div class="accordion-header" onclick="toggleAccordion(this)">
                <span>🛡️ 2-Year Hardware & Manufacturer Warranty</span>
                <span>+</span>
              </div>
              <div class="accordion-body" style="display:none;">
                Every item is backed by a 2-year warranty against defects, supported directly by FashionArena Concierge and official certified partners.
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    startDeliveryCountdown();
  } catch (err) {
    container.innerHTML = `<p style="text-align:center; color: var(--danger); padding:3rem;">Failed to load product: ${err.message}</p>`;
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

function stepQty(delta, maxStock) {
  const input = document.getElementById('detail-qty');
  if (!input) return;
  let val = parseInt(input.value, 10) || 1;
  val = Math.max(1, Math.min(maxStock, val + delta));
  input.value = val;
}

function toggleAccordion(header) {
  const body = header.nextElementSibling;
  const icon = header.querySelector('span:last-child');
  if (body.style.display === 'none') {
    body.style.display = 'block';
    icon.textContent = '−';
  } else {
    body.style.display = 'none';
    icon.textContent = '+';
  }
}

function startDeliveryCountdown() {
  const el = document.getElementById('countdown-timer');
  if (!el) return;

  let totalSeconds = 3 * 3600 + 24 * 60 + 10;
  setInterval(() => {
    if (totalSeconds <= 0) totalSeconds = 4 * 3600;
    totalSeconds--;
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    el.textContent = `${h}h ${m}m ${s < 10 ? '0' + s : s}s`;
  }, 1000);
}

async function toggleDetailWishlist(productId) {
  const user = getUser();
  if (!user) {
    showToast('Please log in to save items to your wishlist', 'error');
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
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function addToCartDetail(productId, maxStock) {
  const user = getUser();
  if (!user) {
    showToast('Please log in to add items to your cart', 'error');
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

  const addBtn = document.getElementById('detail-add-btn');
  if (addBtn) {
    addBtn.disabled = true;
    addBtn.innerHTML = `<span>⏳ Adding to Bag...</span>`;
  }

  try {
    await apiFetch('/cart', {
      method: 'POST',
      body: { productId, quantity: qty }
    });
    showToast(`Added ${qty} item(s) (${selectedSize} / ${selectedColor}) to shopping bag! 🛍️`, 'success');
    updateCartBadge();

    if (addBtn) {
      addBtn.innerHTML = `<span>✓ Added to Bag!</span>`;
      addBtn.style.background = 'linear-gradient(180deg, #10b981 0%, #059669 100%)';
      setTimeout(() => {
        addBtn.disabled = false;
        addBtn.innerHTML = `🛍️ Add to Shopping Bag`;
        addBtn.style.background = '';
      }, 1600);
    }
  } catch (err) {
    showToast(err.message, 'error');
    if (addBtn) {
      addBtn.disabled = false;
      addBtn.innerHTML = `🛍️ Add to Shopping Bag`;
    }
  }
}

async function quickBuyNow(productId, maxStock) {
  await addToCartDetail(productId, maxStock);
  setTimeout(() => {
    window.location.href = '/cart.html';
  }, 600);
}
