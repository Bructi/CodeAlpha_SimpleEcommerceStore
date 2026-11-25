document.addEventListener('DOMContentLoaded', () => {
  if (!requireAuth()) return;
  loadOrders();
});

async function loadOrders() {
  const container = document.getElementById('orders-content');
  if (!container) return;

  try {
    const orders = await apiFetch('/orders');

    if (orders.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 4.5rem 2rem; background: white; border-radius: var(--radius); border: 1px solid var(--border);">
          <div style="font-size: 3rem; margin-bottom: 1rem;">📦</div>
          <h3 style="font-size: 1.5rem; margin-bottom: 0.5rem;">No orders placed yet</h3>
          <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Your completed orders and printable invoices will appear here.</p>
          <a href="/" class="btn">Start Shopping Now</a>
        </div>
      `;
      return;
    }

    container.innerHTML = orders.map(order => {
      const statusClass = order.status === 'Delivered' ? 'status-delivered' : 'status-processing';
      const invoice = order.invoice_no || `INV-2026-${order.id.toString().padStart(6, '0')}`;

      return `
        <div class="order-card">
          <div class="order-header">
            <div class="order-id-group">
              <div>
                <div style="display:flex; align-items:center; gap:0.75rem;">
                  <span class="order-id">Order #${order.id}</span>
                  <span class="order-invoice">${invoice}</span>
                </div>
                <div class="order-date">Placed on ${new Date(order.created_at).toLocaleString()}</div>
              </div>
            </div>
            <div>
              <span class="status-pill ${statusClass}">● ${order.status}</span>
            </div>
          </div>

          <div class="order-items-list">
            ${order.items.map(item => `
              <div class="order-item-row">
                <img src="${item.image_url}" alt="${item.product_name}" class="order-item-img" onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';">
                <span class="order-item-name">${item.product_name}</span>
                <span class="order-item-details">Qty: ${item.quantity} × $${item.price_at_purchase.toFixed(2)}</span>
                <span style="font-weight: 700; font-size:1.05rem; min-width: 90px; text-align: right;">$${(item.quantity * item.price_at_purchase).toFixed(2)}</span>
              </div>
            `).join('')}
          </div>

          <div class="order-footer">
            <div class="order-meta-info">
              <div>📍 <strong>Shipping To:</strong> ${order.shipping_address || 'Standard Delivery Address'}</div>
              <div>💳 <strong>Payment:</strong> ${order.payment_method || 'Credit / Debit Card'}</div>
            </div>
            <div style="display:flex; align-items:center; gap:1.25rem;">
              <div style="font-size:1.25rem; font-weight:800;">
                Total: <span style="color: var(--primary);">$${order.total.toFixed(2)}</span>
              </div>
              <button class="btn btn-sm btn-success" onclick="viewOrderReceipt(${order.id})">
                📄 View Receipt
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  } catch (err) {
    container.innerHTML = `<p style="text-align:center; color: var(--danger);">Failed to load orders: ${err.message}</p>`;
  }
}

async function viewOrderReceipt(orderId) {
  const modal = document.getElementById('receipt-modal');
  const inner = document.getElementById('receipt-modal-inner');
  if (!modal || !inner) return;

  inner.innerHTML = '<p style="text-align:center; padding:3rem; color:var(--text-muted);">Loading official receipt...</p>';
  modal.style.display = 'flex';

  try {
    const receipt = await apiFetch(`/orders/${orderId}/receipt`);

    inner.innerHTML = `
      <div class="modal-header no-print">
        <h3>Official Tax Invoice & Receipt</h3>
        <button class="modal-close" onclick="closeReceiptModal()">✕</button>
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
              <div style="margin-top:0.5rem; font-weight:800; font-size:1.1rem; color:var(--text-main);">${receipt.invoiceNo}</div>
              <div class="receipt-meta">${new Date(receipt.createdAt).toLocaleString()}</div>
            </div>
          </div>

          <div class="receipt-details-grid">
            <div>
              <strong style="color:var(--text-muted); font-size:0.8rem; text-transform:uppercase;">Customer Billed To:</strong>
              <div style="font-weight:700; color:var(--text-main); margin-top:0.2rem;">${receipt.customer.name}</div>
              <div style="color:var(--text-muted);">${receipt.customer.email}</div>
            </div>
            <div>
              <strong style="color:var(--text-muted); font-size:0.8rem; text-transform:uppercase;">Shipping & Payment:</strong>
              <div style="font-weight:600; color:var(--text-main); margin-top:0.2rem;">${receipt.shippingAddress}</div>
              <div style="color:var(--text-muted);">Payment: ${receipt.paymentMethod}</div>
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
              ${receipt.items.map(item => `
                <tr>
                  <td>
                    <strong>${item.name}</strong>
                  </td>
                  <td style="text-align:center;">${item.quantity}</td>
                  <td style="text-align:right;">$${item.price.toFixed(2)}</td>
                  <td style="text-align:right; font-weight:700;">$${item.total.toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="receipt-summary">
            <div class="receipt-summary-row">
              <span>Subtotal:</span>
              <span>$${receipt.subtotal.toFixed(2)}</span>
            </div>
            ${receipt.discount > 0 ? `
              <div class="receipt-summary-row" style="color:var(--success); font-weight:700;">
                <span>Promo Discount (${receipt.couponCode || 'PROMO'}):</span>
                <span>-$${receipt.discount.toFixed(2)}</span>
              </div>
            ` : ''}
            <div class="receipt-summary-row">
              <span>Estimated Tax (5%):</span>
              <span>$${receipt.tax.toFixed(2)}</span>
            </div>
            <div class="receipt-summary-row">
              <span>VIP Courier Shipping:</span>
              <span style="color:var(--success); font-weight:600;">FREE</span>
            </div>
            <div class="receipt-summary-total">
              <span>Grand Total Paid:</span>
              <span style="color:var(--primary);">$${receipt.total.toFixed(2)}</span>
            </div>
          </div>

          <div style="margin-top:1.5rem; text-align:center; font-size:0.82rem; color:var(--text-muted); border-top:1px dashed var(--border); padding-top:1rem;">
            Thank you for shopping with FashionArena! This document serves as your official purchase confirmation and warranty record.
          </div>
        </div>

        <div class="no-print" style="display:flex; gap:1rem; justify-content:flex-end; margin-top:1.75rem;">
          <button class="btn btn-secondary" onclick="closeReceiptModal()">Close</button>
          <button class="btn btn-success" onclick="printReceipt()">🖨️ Print / Download Receipt</button>
        </div>
      </div>
    `;
  } catch (err) {
    inner.innerHTML = `<p style="text-align:center; padding:3rem; color:var(--danger);">Failed to load receipt: ${err.message}</p>`;
  }
}

function printReceipt() {
  const currentY = window.scrollY;
  window.scrollTo(0, 0);
  window.print();
  window.scrollTo(0, currentY);
}

function closeReceiptModal() {
  const modal = document.getElementById('receipt-modal');
  if (modal) modal.style.display = 'none';
}
