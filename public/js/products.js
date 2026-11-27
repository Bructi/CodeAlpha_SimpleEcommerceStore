let currentCategory = 'All';
let currentSearch = '';
let currentSort = 'featured';
let wishlistedIds = new Set();
let rawProducts = [];

document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const catParam = urlParams.get('category');
  if (catParam) {
    currentCategory = catParam;
  }

  await loadWishlistIds();
  await loadCategories();
  await loadProducts();

  const searchBox = document.getElementById('search-box');
  const clearBtn = document.getElementById('search-clear-btn');
  const sortSelect = document.getElementById('sort-select');

  if (searchBox) {
    let debounceTimer;
    searchBox.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      const val = e.target.value.trim();
      if (clearBtn) {
        clearBtn.style.display = val ? 'block' : 'none';
      }
      debounceTimer = setTimeout(() => {
        currentSearch = val;
        loadProducts();
      }, 250);
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        searchBox.value = '';
        clearBtn.style.display = 'none';
        currentSearch = '';
        loadProducts();
        searchBox.focus();
      });
    }

    // Keyboard shortcut (Ctrl+K or Cmd+K) to focus search
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchBox.focus();
      }
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      renderProductsGrid();
    });
  }
});

async function loadWishlistIds() {
  const user = getUser();
  if (!user) return;
  try {
    const ids = await apiFetch('/wishlist/ids');
    wishlistedIds = new Set(ids);
  } catch (e) {
    console.log('Wishlist load notice:', e);
  }
}

async function loadCategories() {
  try {
    const categories = await apiFetch('/products/meta/categories');
    const container = document.getElementById('categories-container');
    if (!container) return;

    categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = `cat-btn ${currentCategory === cat ? 'active' : ''}`;
      btn.dataset.category = cat;
      btn.innerHTML = `${getCategoryIcon(cat)} ${cat}`;
      btn.onclick = () => filterCategory(cat, btn);
      container.appendChild(btn);
    });

    const user = getUser();
    if (user) {
      const wishBtn = document.createElement('button');
      wishBtn.className = `cat-btn ${currentCategory === 'Wishlist' ? 'active' : ''}`;
      wishBtn.dataset.category = 'Wishlist';
      wishBtn.innerHTML = `❤️ Saved Wishlist`;
      wishBtn.onclick = () => filterCategory('Wishlist', wishBtn);
      container.appendChild(wishBtn);
    }

    const allBtn = container.querySelector('[data-category="All"]');
    if (allBtn) {
      if (currentCategory !== 'All') allBtn.classList.remove('active');
      allBtn.innerHTML = `✨ All Products`;
      allBtn.onclick = () => filterCategory('All', allBtn);
    }
  } catch (err) {
    console.error('Failed to load categories', err);
  }
}

function getCategoryIcon(cat) {
  switch (cat.toLowerCase()) {
    case 'electronics': return '⚡';
    case 'clothing':
    case 'fashion': return '👔';
    case 'home & kitchen':
    case 'home': return '☕';
    default: return '📦';
  }
}

function filterCategory(cat, activeBtn) {
  currentCategory = cat;
  document.querySelectorAll('.cat-btn').forEach(btn => btn.classList.remove('active'));
  activeBtn.classList.add('active');
  loadProducts();
}

async function loadProducts() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 3rem;">Loading curated pieces...</p>';

  try {
    let products = [];
    if (currentCategory === 'Wishlist') {
      const user = getUser();
      if (!user) {
        grid.innerHTML = `
          <div style="grid-column: 1/-1; text-align: center; padding: 4rem 2rem; background: white; border-radius: var(--radius-lg); border: 1px solid var(--border); box-shadow: var(--shadow-sm);">
            <div style="font-size:2.8rem; margin-bottom:1rem;">❤️</div>
            <h3 style="font-size: 1.4rem; margin-bottom: 0.5rem; color: var(--text-main); font-weight: 800;">Sign in to view your Saved Wishlist</h3>
            <p style="color: var(--text-muted); margin-bottom: 1.5rem; max-width: 420px; margin-left: auto; margin-right: auto;">
              Save your favorite luxury garments, tech gear, and artisan pieces in one dedicated space.
            </p>
            <a href="/login.html" class="btn btn-lg">Sign In Now</a>
          </div>
        `;
        return;
      }
      products = await apiFetch('/wishlist');
      if (currentSearch) {
        const q = currentSearch.toLowerCase();
        products = products.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
      }
    } else {
      let url = `/products?category=${encodeURIComponent(currentCategory)}`;
      if (currentSearch) {
        url += `&search=${encodeURIComponent(currentSearch)}`;
      }
      products = await apiFetch(url);
    }

    rawProducts = products;
    renderProductsGrid();
  } catch (err) {
    grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--danger);">Failed to load products: ${err.message}</p>`;
  }
}

function renderProductsGrid() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  let products = [...rawProducts];

  // Sorting
  if (currentSort === 'price-asc') {
    products.sort((a, b) => a.price - b.price);
  } else if (currentSort === 'price-desc') {
    products.sort((a, b) => b.price - a.price);
  } else if (currentSort === 'rating') {
    products.sort((a, b) => (b.rating || 4.8) - (a.rating || 4.8));
  } else if (currentSort === 'name') {
    products.sort((a, b) => a.name.localeCompare(b.name));
  }

  if (products.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 4.5rem 2rem; background: white; border-radius: var(--radius-lg); border: 1px solid var(--border); box-shadow: var(--shadow-sm);">
        <div style="font-size:3rem; margin-bottom:1rem;">${currentCategory === 'Wishlist' ? '❤️' : '🔍'}</div>
        <h3 style="font-size: 1.45rem; font-weight: 800; margin-bottom: 0.5rem; color: var(--text-main);">
          ${currentCategory === 'Wishlist' ? 'Your Wishlist is currently empty' : 'No matching products found'}
        </h3>
        <p style="color: var(--text-muted); margin-bottom: 1.5rem; max-width: 440px; margin-left: auto; margin-right: auto;">
          ${currentCategory === 'Wishlist' ? 'Click the heart icon on any product in our catalog to save your favorites.' : 'Try adjusting your search terms or selecting a different category filter.'}
        </p>
        <button class="btn btn-secondary" onclick="resetFilters()">Explore All Products</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = products.map(p => {
    const isSaved = wishlistedIds.has(p.id);
    const stock = p.stock !== undefined ? p.stock : 10;
    const stockClass = stock > 10 ? '' : (stock > 0 ? 'low' : 'out');
    const stockLabel = stock > 10 ? 'In Stock' : (stock > 0 ? `Only ${stock} left` : 'Sold Out');

    return `
      <div class="product-card">
        <div class="product-img-wrapper">
          <span class="product-badge">${p.category}</span>
          <span class="product-stock-tag">
            <span class="stock-dot ${stockClass}"></span>
            <span>${stockLabel}</span>
          </span>
          <button class="wishlist-btn ${isSaved ? 'active' : ''}" title="${isSaved ? 'Remove from Wishlist' : 'Save to Wishlist'}" onclick="toggleWishlistQuick(event, ${p.id})">
            ${isSaved ? '❤️' : '🤍'}
          </button>
          <a href="/product.html?id=${p.id}" aria-label="View ${p.name}">
            <img src="${p.image_url}" alt="${p.name}" class="product-img" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';">
          </a>
        </div>
        <div class="product-info">
          <div class="product-rating">
            <span class="product-rating-stars">★★★★★</span>
            <span>${p.rating || 4.8}</span>
            <span class="product-rating-count">(${p.review_count || 120})</span>
          </div>
          <h3 class="product-title">
            <a href="/product.html?id=${p.id}">${p.name}</a>
          </h3>
          <p class="product-desc">${p.description}</p>
          <div class="product-bottom">
            <span class="product-price">$${p.price.toFixed(2)}</span>
            <button class="btn btn-sm" id="btn-add-${p.id}" onclick="addToCartQuick(${p.id}, this)">
              Add to Bag
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function toggleWishlistQuick(event, productId) {
  event.preventDefault();
  event.stopPropagation();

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

    if (res.status === 'added') {
      wishlistedIds.add(productId);
      showToast('Added to your wishlist ❤️');
    } else {
      wishlistedIds.delete(productId);
      showToast('Removed from wishlist');
    }

    if (currentCategory === 'Wishlist') {
      loadProducts();
    } else {
      renderProductsGrid();
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function addToCartQuick(productId, btnElement) {
  const user = getUser();
  if (!user) {
    showToast('Please log in to add items to your bag', 'error');
    setTimeout(() => { window.location.href = '/login.html'; }, 1000);
    return;
  }

  // Micro-interaction button state
  if (btnElement) {
    btnElement.disabled = true;
    btnElement.innerHTML = `<span>⏳ Adding...</span>`;
  }

  try {
    await apiFetch('/cart', {
      method: 'POST',
      body: { productId, quantity: 1 }
    });

    showToast('Item added to your shopping bag! 🛍️', 'success');
    updateCartBadge();

    if (btnElement) {
      btnElement.innerHTML = `<span>✓ Added!</span>`;
      btnElement.style.background = 'linear-gradient(180deg, #10b981 0%, #059669 100%)';
      setTimeout(() => {
        btnElement.disabled = false;
        btnElement.innerHTML = `Add to Bag`;
        btnElement.style.background = '';
      }, 1500);
    }
  } catch (err) {
    showToast(err.message, 'error');
    if (btnElement) {
      btnElement.disabled = false;
      btnElement.innerHTML = `Add to Bag`;
    }
  }
}

function resetFilters() {
  currentCategory = 'All';
  currentSearch = '';
  const searchBox = document.getElementById('search-box');
  if (searchBox) searchBox.value = '';
  const clearBtn = document.getElementById('search-clear-btn');
  if (clearBtn) clearBtn.style.display = 'none';

  document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === 'All');
  });

  loadProducts();
}
