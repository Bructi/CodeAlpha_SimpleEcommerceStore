let currentCartItems = [];
let appliedCoupon = null;

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAuth()) return;
  loadCart();
});

async function loadCart() {
  const container = document.getElementById('cart-content');
  if (!container) return;

  try {
    const items = await apiFetch('/cart');
    currentCartItems = items;

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-cart-state">
          <div style="font-size: 3rem; margin-bottom: 1rem;">🛍️</div>
          <h3>Your cart is empty</h3>
          <p>Discover hand-picked runway fashion, accessories, and essentials in our catalog.</p>
          <a href="/" class="btn">Explore Catalog</a>
        </div>
      `;
      updateCartBadge();
      return;
    }

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Free shipping threshold at $100
    const shippingThreshold = 100;
    const shippingProgress = Math.min(100, Math.round((subtotal / shippingThreshold) * 100));
    const shippingLeft = Math.max(0, shippingThreshold - subtotal);

    // Coupon discount calculation
    let discount = 0;
    if (appliedCoupon) {
      // Re-validate based on current subtotal
      if (appliedCoupon.code === 'FASHION20') discount = Math.round(subtotal * 0.20 * 100) / 100;
      else if (appliedCoupon.code === 'ARENA15') discount = Math.round(subtotal * 0.15 * 100) / 100;
      else if (appliedCoupon.code === 'WELCOME10') discount = Math.min(subtotal, 10);
      else if (appliedCoupon.code === 'VIP30') discount = Math.round(subtotal * 0.30 * 100) / 100;
    }

    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round(taxable * 0.05 * 100) / 100;
    const total = Math.round((taxable + tax) * 100) / 100;

    container.innerHTML = `
      <div class="cart-layout">
        <div class="cart-items-container">
          <!-- Free Courier Progress Bar -->
          <div class="shipping-progress-card">
            <div class="shipping-progress-header">
              <span>🚀 VIP Express Courier</span>
              <span>${shippingLeft === 0 ? '✨ UNLOCKED' : `$${shippingLeft.toFixed(2)} to unlock`}</span>
            </div>
            <div class="shipping-progress-track">
              <div class="shipping-progress-fill" style="width: ${shippingProgress}%;"></div>
            </div>
            <div style="font-size:0.82rem; color:var(--text-muted); margin-top:0.4rem;">
              ${shippingLeft === 0
                ? '🎉 Congratulations! Your order qualifies for Free VIP Express Courier.'
                : `Add $${shippingLeft.toFixed(2)} more of luxury essentials for Free VIP Courier.`}
            </div>
          </div>

          ${items.map(item => `
            <div class="cart-item">
              <img src="${item.image_url}" alt="${item.name}" class="cart-item-img" onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';">
              <div class="cart-item-info">
                <h4 class="cart-item-title"><a href="/product.html?id=${item.product_id}">${item.name}</a></h4>
                <div class="cart-item-price">$${item.price.toFixed(2)} each</div>
                <div class="qty-controls">
                  <button class="qty-btn" onclick="updateQty(${item.cart_id}, ${item.quantity - 1})">-</button>
                  <span class="qty-val">${item.quantity}</span>
                  <button class="qty-btn" onclick="updateQty(${item.cart_id}, ${item.quantity + 1})" ${item.quantity >= item.stock ? 'disabled' : ''}>+</button>
                  <span style="font-size:0.8rem; color:var(--text-muted); margin-left:0.5rem;">(${item.stock} in stock)</span>
                </div>
              </div>
              <div style="text-align: right;">
                <div style="font-weight: 800; font-size:1.15rem; margin-bottom: 0.6rem; color:var(--text-main);">$${(item.price * item.quantity).toFixed(2)}</div>
                <button class="btn btn-sm btn-danger" onclick="removeItem(${item.cart_id})">Remove</button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="summary-card">
          <h2>Order Summary</h2>
          <div class="summary-row">
            <span>Subtotal (${items.length} items)</span>
            <span>$${subtotal.toFixed(2)}</span>
          </div>

          ${discount > 0 ? `
            <div class="summary-row" style="color:var(--success); font-weight:700;">
              <span>Promo Discount (${appliedCoupon.code})</span>
              <span>-$${discount.toFixed(2)}</span>
            </div>
          ` : ''}

          <div class="summary-row">
            <span>Estimated Tax (5%)</span>
            <span>$${tax.toFixed(2)}</span>
          </div>
          <div class="summary-row">
            <span>VIP Courier Delivery</span>
            <span style="color:var(--success); font-weight:600;">FREE</span>
          </div>

          <!-- Promo Code Input -->
          <div class="coupon-section">
            <div style="font-size:0.86rem; font-weight:700; color:var(--text-secondary); margin-bottom:0.4rem;">Have a Promo Code?</div>
            ${appliedCoupon ? `
              <div class="coupon-tag-applied">
                <span>🏷️ ${appliedCoupon.code} applied (-$${discount.toFixed(2)})</span>
                <button onclick="removeCoupon()" style="background:none; border:none; cursor:pointer; color:#065f46; font-weight:bold; margin-left:4px;">✕</button>
              </div>
            ` : `
              <div class="coupon-input-group">
                <input type="text" id="coupon-code-input" placeholder="e.g. FASHION20 or ARENA15">
                <button class="btn btn-sm btn-secondary" onclick="applyCoupon(${subtotal})">Apply</button>
              </div>
              <div style="display:flex; align-items:center; gap:0.4rem; margin-top:0.5rem; flex-wrap:wrap;">
                <span style="font-size:0.75rem; color:var(--text-muted);">Quick Apply:</span>
                <button type="button" class="btn-demo-fill" onclick="quickApplyCoupon('FASHION20', ${subtotal})">FASHION20 (-20%)</button>
                <button type="button" class="btn-demo-fill" onclick="quickApplyCoupon('ARENA15', ${subtotal})">ARENA15 (-15%)</button>
                <button type="button" class="btn-demo-fill" onclick="quickApplyCoupon('VIP30', ${subtotal})">VIP30 (-30%)</button>
              </div>
            `}
          </div>

          <div class="summary-total">
            <span>Total Payable</span>
            <span>$${total.toFixed(2)}</span>
          </div>
          <button id="checkout-btn" class="btn btn-lg" style="width: 100%;" onclick="openCheckoutModal(${subtotal}, ${tax}, ${total}, ${discount}, '${appliedCoupon ? appliedCoupon.code : ''}')">
            Proceed to Checkout →
          </button>
        </div>
      </div>
    `;

    updateCartBadge();
  } catch (err) {
    container.innerHTML = `<p style="text-align:center; color: var(--danger);">Failed to load cart: ${err.message}</p>`;
  }
}

function quickApplyCoupon(code, subtotal) {
  const input = document.getElementById('coupon-code-input');
  if (input) input.value = code;
  applyCoupon(subtotal);
}

async function applyCoupon(subtotal) {
  const input = document.getElementById('coupon-code-input');
  if (!input) return;
  const code = input.value.trim();
  if (!code) {
    showToast('Please enter a coupon code', 'error');
    return;
  }

  try {
    const res = await apiFetch('/orders/validate-coupon', {
      method: 'POST',
      body: { code, subtotal }
    });

    appliedCoupon = {
      code: res.code,
      discount: res.discount,
      desc: res.desc
    };

    showToast(`🎉 ${res.desc} applied!`);
    loadCart();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function removeCoupon() {
  appliedCoupon = null;
  showToast('Coupon removed');
  loadCart();
}

async function updateQty(cartId, newQty) {
  if (newQty <= 0) {
    return removeItem(cartId);
  }

  try {
    await apiFetch(`/cart/${cartId}`, {
      method: 'PUT',
      body: { quantity: newQty }
    });
    loadCart();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function removeItem(cartId) {
  try {
    await apiFetch(`/cart/${cartId}`, {
      method: 'DELETE'
    });
    showToast('Item removed from cart');
    loadCart();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

/* ==========================================================================
   Checkout & Live Delivery Simulator & Receipt Generation Flow
   ========================================================================== */

function openCheckoutModal(subtotal, tax, total, discount, couponCode) {
  const modal = document.getElementById('checkout-modal');
  const user = getUser();
  if (!modal) return;

  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3>💳 Complete Your Order</h3>
        <button class="modal-close" onclick="closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <form id="checkout-form" onsubmit="submitOrder(event, ${total}, '${couponCode || ''}')">
          <div class="form-group">
            <label>Customer Name</label>
            <input type="text" value="${user ? user.name : ''}" required readonly style="background:#f8fafc;">
          </div>
          <div class="form-group">
            <label>Shipping Address</label>
            <input type="text" id="shipping-address" required value="742 Evergreen Terrace, Springfield, OR 97477" placeholder="Enter delivery address">
          </div>
          <div class="form-group">
            <label>Payment Method</label>
            <select id="payment-method" onchange="toggleCardInputs(this.value)">
              <option value="Credit / Debit Card">Credit / Debit Card (Instant)</option>
              <option value="Apple Pay / UPI">Apple Pay / UPI</option>
              <option value="Cash on Delivery">Cash on Delivery (COD)</option>
            </select>
          </div>

          <div id="card-fields">
            <div class="form-group">
              <label>Card Number</label>
              <input type="text" placeholder="•••• •••• •••• 4242" value="4242 •••• •••• 4242" required>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem;">
              <div class="form-group">
                <label>Expiry (MM/YY)</label>
                <input type="text" placeholder="12/28" value="12/28" required>
              </div>
              <div class="form-group">
                <label>Security Code (CVV)</label>
                <input type="password" placeholder="•••" value="888" required maxlength="4">
              </div>
            </div>
          </div>

          <div style="background:var(--bg-subtle); padding:1rem; border-radius:var(--radius); margin:1.25rem 0; font-size:0.95rem;">
            ${discount > 0 ? `
              <div style="display:flex; justify-content:space-between; margin-bottom:0.3rem; color:var(--success); font-weight:600;">
                <span>Coupon Applied (${couponCode}):</span>
                <span>-$${discount.toFixed(2)}</span>
              </div>
            ` : ''}
            <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem;">
              <span>Total Payable Amount:</span>
              <span style="font-weight:800; color:var(--primary); font-size:1.15rem;">$${total.toFixed(2)}</span>
            </div>
            <div style="font-size:0.8rem; color:var(--text-muted);">Includes free express delivery & live order tracking.</div>
          </div>

          <button type="submit" id="pay-submit-btn" class="btn btn-lg" style="width:100%;">
            🔒 Authorize Payment & Place Order ($${total.toFixed(2)})
          </button>
        </form>
      </div>
    </div>
  `;

  modal.style.display = 'flex';
}

function toggleCardInputs(method) {
  const cardFields = document.getElementById('card-fields');
  if (!cardFields) return;
  if (method === 'Cash on Delivery') {
    cardFields.style.display = 'none';
  } else {
    cardFields.style.display = 'block';
  }
}

function closeModal() {
  const modal = document.getElementById('checkout-modal');
  if (modal) modal.style.display = 'none';
}

async function submitOrder(e, total, couponCode) {
  e.preventDefault();
  const btn = document.getElementById('pay-submit-btn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Processing Payment...';
  }

  const shippingAddress = document.getElementById('shipping-address').value;
  const paymentMethod = document.getElementById('payment-method').value;

  try {
    // 1. Send Order to Server with applied coupon
    const orderData = await apiFetch('/orders', {
      method: 'POST',
      body: { paymentMethod, shippingAddress, couponCode }
    });

    appliedCoupon = null; // reset coupon after successful purchase

    // 2. Start Live Step-by-Step Delivery Simulator
    startDeliverySimulation(orderData);
    updateCartBadge();
  } catch (err) {
    showToast(err.message, 'error');
    if (btn) {
      btn.disabled = false;
      btn.textContent = `🔒 Authorize Payment & Place Order ($${total.toFixed(2)})`;
    }
  }
}

function startDeliverySimulation(orderData) {
  const modal = document.getElementById('checkout-modal');
  if (!modal) return;

  modal.innerHTML = `
    <div class="modal-content" style="max-width: 680px;">
      <div class="modal-header">
        <h3>🚀 Real-Time Order Processing & Delivery</h3>
      </div>
      <div class="modal-body tracker-container">
        <p style="text-align: center; color: var(--text-secondary); margin-bottom: 2rem;">
          Order <strong>#${orderData.orderId}</strong> (${orderData.invoiceNo}) is in transit. Live status updates:
        </p>

        <div class="tracker-steps">
          <div class="tracker-progress-bar" id="sim-progress-bar"></div>

          <div class="tracker-node active" id="node-1">
            <div class="node-icon">💳</div>
            <div class="node-label">Payment Confirmed</div>
          </div>
          <div class="tracker-node" id="node-2">
            <div class="node-icon">📦</div>
            <div class="node-label">Packed & Ready</div>
          </div>
          <div class="tracker-node" id="node-3">
            <div class="node-icon">🚚</div>
            <div class="node-label">Out for Delivery</div>
          </div>
          <div class="tracker-node" id="node-4">
            <div class="node-icon">✅</div>
            <div class="node-label">Delivered!</div>
          </div>
        </div>

        <div id="sim-status-box" style="background:var(--primary-light); color:var(--primary); padding:1rem; border-radius:var(--radius); text-align:center; font-weight:700; margin-bottom:1.5rem;">
          💳 Payment authorized successfully! Preparing your package...
        </div>

        <div id="receipt-action-area" style="text-align:center; display:none;">
          <button class="btn btn-lg btn-success" onclick="renderReceiptInModal(${JSON.stringify(orderData).replace(/"/g, '&quot;')})">
            📄 View & Print Official Order Receipt
          </button>
        </div>
      </div>
    </div>
  `;

  const bar = document.getElementById('sim-progress-bar');
  const statusBox = document.getElementById('sim-status-box');
  const node1 = document.getElementById('node-1');
  const node2 = document.getElementById('node-2');
  const node3 = document.getElementById('node-3');
  const node4 = document.getElementById('node-4');

  // Step 1: Confirmed (1.2s)
  setTimeout(() => {
    node1.className = 'tracker-node completed';
    node2.className = 'tracker-node active';
    bar.style.width = '33%';
    statusBox.textContent = '📦 Order picked, quality checked, and packaged at fulfillment center.';
  }, 1200);

  // Step 2: Out for delivery (2.5s)
  setTimeout(() => {
    node2.className = 'tracker-node completed';
    node3.className = 'tracker-node active';
    bar.style.width = '66%';
    statusBox.textContent = '🚚 Courier vehicle is en route to your shipping address.';
  }, 2500);

  // Step 3: Delivered successfully (4.0s)
  setTimeout(async () => {
    node3.className = 'tracker-node completed';
    node4.className = 'tracker-node completed';
    bar.style.width = '100%';
    statusBox.style.background = 'var(--success-light)';
    statusBox.style.color = 'var(--success)';
    statusBox.innerHTML = '🎉 <strong>Order Delivered Successfully!</strong> Delivered to front porch.';

    // Update status in backend database
    try {
      await apiFetch(`/orders/${orderData.orderId}/status`, {
        method: 'PATCH',
        body: { status: 'Delivered' }
      });
      orderData.status = 'Delivered';
    } catch (e) {
      console.log('Status update notice:', e);
    }

    // Show receipt action
    const actionArea = document.getElementById('receipt-action-area');
    if (actionArea) actionArea.style.display = 'block';

    // Auto-open receipt after short moment
    setTimeout(() => {
      renderReceiptInModal(orderData);
    }, 1200);
  }, 4000);
}

function renderReceiptInModal(order) {
  const modal = document.getElementById('checkout-modal');
  if (!modal) return;

  const dateStr = new Date(order.createdAt || Date.now()).toLocaleString();
  const subtotal = order.subtotal || order.total;
  const discount = order.discount || 0;
  const tax = order.tax || Math.round((subtotal - discount) * 0.05 * 100) / 100;
  const total = order.total;

  modal.innerHTML = `
    <div class="modal-content" style="max-width: 720px;">
      <div class="modal-header no-print">
        <h3>Official Tax Invoice & Receipt</h3>
        <button class="modal-close" onclick="closeModal(); window.location.href='/orders.html';">✕</button>
      </div>
      <div class="modal-body">
        <div id="printable-receipt" class="receipt-paper">
          <div class="receipt-header">
            <div>
              <div class="receipt-title">🛍️ FashionArena Inc.</div>
              <div class="receipt-meta">
                Verified E-Commerce Merchant<br>
                support@fashionarena.com | www.fashionarena.com
              </div>
            </div>
            <div style="text-align: right;">
              <span class="status-pill status-delivered">✓ Delivered</span>
              <div style="margin-top:0.5rem; font-weight:800; font-size:1.1rem; color:var(--text-main);">${order.invoiceNo || 'INV-2026-0001'}</div>
              <div class="receipt-meta">${dateStr}</div>
            </div>
          </div>

          <div class="receipt-details-grid">
            <div>
              <strong style="color:var(--text-muted); font-size:0.8rem; text-transform:uppercase;">Customer Billed To:</strong>
              <div style="font-weight:700; color:var(--text-main); margin-top:0.2rem;">${order.customer?.name || 'Valued Customer'}</div>
              <div style="color:var(--text-muted);">${order.customer?.email || 'customer@example.com'}</div>
            </div>
            <div>
              <strong style="color:var(--text-muted); font-size:0.8rem; text-transform:uppercase;">Shipping & Payment:</strong>
              <div style="font-weight:600; color:var(--text-main); margin-top:0.2rem;">${order.shippingAddress || '742 Evergreen Terrace, Springfield'}</div>
              <div style="color:var(--text-muted);">Payment: ${order.paymentMethod || 'Credit / Debit Card'}</div>
            </div>
          </div>

          <table class="receipt-table">
            <thead>
              <tr>
                <th>Item Description</th>
                <th style="text-align:center;">Qty</th>
                <th style="text-align:right;">Unit Price</th>
                <th style="text-align:right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${(order.items || []).map(item => `
                <tr>
                  <td>
                    <strong>${item.name || item.product_name}</strong>
                  </td>
                  <td style="text-align:center;">${item.quantity}</td>
                  <td style="text-align:right;">$${Number(item.price || item.price_at_purchase).toFixed(2)}</td>
                  <td style="text-align:right; font-weight:700;">$${(item.quantity * Number(item.price || item.price_at_purchase)).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="receipt-summary">
            <div class="receipt-summary-row">
              <span>Subtotal:</span>
              <span>$${subtotal.toFixed(2)}</span>
            </div>
            ${discount > 0 ? `
              <div class="receipt-summary-row" style="color:var(--success); font-weight:700;">
                <span>Promo Discount (${order.couponCode || 'PROMO'}):</span>
                <span>-$${discount.toFixed(2)}</span>
              </div>
            ` : ''}
            <div class="receipt-summary-row">
              <span>Estimated Tax (5%):</span>
              <span>$${tax.toFixed(2)}</span>
            </div>
            <div class="receipt-summary-row">
              <span>VIP Courier Shipping:</span>
              <span style="color:var(--success); font-weight:600;">FREE</span>
            </div>
            <div class="receipt-summary-total">
              <span>Grand Total Paid:</span>
              <span style="color:var(--primary);">$${total.toFixed(2)}</span>
            </div>
          </div>

          <div style="margin-top:1.5rem; text-align:center; font-size:0.82rem; color:var(--text-muted); border-top:1px dashed var(--border); padding-top:1rem;">
            Thank you for shopping with FashionArena! This document serves as your official purchase confirmation and warranty record.
          </div>
        </div>

        <div class="no-print" style="display:flex; gap:1rem; justify-content:flex-end; margin-top:1.75rem;">
          <a href="/orders.html" class="btn btn-secondary">Go to Order History</a>
          <button class="btn btn-success" onclick="printReceipt()">🖨️ Print / Download Receipt</button>
        </div>
      </div>
    </div>
  `;
}

function printReceipt() {
  const currentY = window.scrollY;
  window.scrollTo(0, 0);
  window.print();
  window.scrollTo(0, currentY);
}
