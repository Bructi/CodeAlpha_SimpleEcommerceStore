let currentCategory = 'All';
let currentSearch = '';
let wishlistedIds = new Set();

document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const catParam = urlParams.get('category');
  if (catParam) {
    currentCategory = catParam;
  }

  await loadWishlistIds();
  await loadCategories();
  loadProducts();

  const searchBox = document.getElementById('search-box');
  if (searchBox) {
    let debounceTimer;
    searchBox.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        currentSearch = e.target.value.trim();
        loadProducts();
      }, 300);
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
      btn.textContent = cat;
      btn.onclick = () => filterCategory(cat, btn);
      container.appendChild(btn);
    });

    const user = getUser();
    if (user) {
      const wishBtn = document.createElement('button');
      wishBtn.className = `cat-btn ${currentCategory === 'Wishlist' ? 'active' : ''}`;
      wishBtn.dataset.category = 'Wishlist';
      wishBtn.textContent = '❤️ Saved Wishlist';
      wishBtn.onclick = () => filterCategory('Wishlist', wishBtn);
      container.appendChild(wishBtn);
    }

    const allBtn = container.querySelector('[data-category="All"]');
    if (allBtn) {
      if (currentCategory !== 'All') allBtn.classList.remove('active');
      allBtn.onclick = () => filterCategory('All', allBtn);
    }
  } catch (err) {
    console.error('Failed to load categories', err);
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

  grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 3rem;">Loading curated catalog...</p>';

  try {
    let products = [];
    if (currentCategory === 'Wishlist') {
      const user = getUser();
      if (!user) {
        grid.innerHTML = `
          <div style="grid-column: 1/-1; text-align: center; padding: 4rem 2rem; background: white; border-radius: var(--radius); border: 1px solid var(--border);">
            <div style="font-size:2.5rem; margin-bottom:1rem;">❤️</div>
            <h3 style="font-size: 1.35rem; margin-bottom: 0.5rem; color: var(--text-main);">Sign in to view your Saved Wishlist</h3>
            <p style="color: var(--text-muted); margin-bottom: 1.25rem;">Keep track of your favorite runway pieces and gear.</p>
            <a href="/login.html" class="btn">Login Now</a>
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

    if (products.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 4rem 2rem; background: white; border-radius: var(--radius); border: 1px solid var(--border);">
          <div style="font-size:2.5rem; margin-bottom:1rem;">${currentCategory === 'Wishlist' ? '❤️' : '🔍'}</div>
          <h3 style="font-size: 1.35rem; margin-bottom: 0.5rem; color: var(--text-main);">
            ${currentCategory === 'Wishlist' ? 'Your Wishlist is empty' : 'No products found'}
          </h3>
          <p style="color: var(--text-muted); margin-bottom: 1.25rem;">
            ${currentCategory === 'Wishlist' ? 'Click the heart icon on any product to save it here.' : 'Try adjusting your search or category filter.'}
          </p>
          <button class="btn btn-sm btn-secondary" onclick="resetFilters()">Explore All Products</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = products.map(p => {
      const isSaved = wishlistedIds.has(p.id);
      return `
        <div class="product-card">
          <div class="product-img-wrapper">
            <span class="product-badge">${p.category}</span>
            <button class="wishlist-btn ${isSaved ? 'active' : ''}" title="${isSaved ? 'Remove from Wishlist' : 'Save to Wishlist'}" onclick="toggleWishlistQuick(event, ${p.id})">
              ${isSaved ? '❤️' : '🤍'}
            </button>
            <a href="/product.html?id=${p.id}">
              <img src="${p.image_url}" alt="${p.name}" class="product-img" onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';">
            </a>
          </div>
          <div class="product-info">
            <div class="product-rating">
              ★ ${p.rating || 4.8} <span class="product-rating-count">(${p.review_count || 120})</span>
            </div>
            <h3 class="product-title"><a href="/product.html?id=${p.id}">${p.name}</a></h3>
            <p class="product-desc">${p.description}</p>
            <div class="product-bottom">
              <span class="product-price">$${p.price.toFixed(2)}</span>
              <button class="btn btn-sm" onclick="addToCartQuick(${p.id})">Add to Cart</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  } catch (err) {
    grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--danger);">Failed to load products: ${err.message}</p>`;
  }
}

async function toggleWishlistQuick(event, productId) {
  event.preventDefault();
  event.stopPropagation();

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

    if (res.wishlisted) {
      wishlistedIds.add(productId);
      showToast('Saved to your Wishlist ❤️');
    } else {
      wishlistedIds.delete(productId);
      showToast('Removed from Wishlist');
    }

    if (currentCategory === 'Wishlist') {
      loadProducts();
    } else {
      const btn = event.currentTarget;
      if (btn) {
        btn.classList.toggle('active', res.wishlisted);
        btn.textContent = res.wishlisted ? '❤️' : '🤍';
      }
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function resetFilters() {
  currentCategory = 'All';
  currentSearch = '';
  const searchBox = document.getElementById('search-box');
  if (searchBox) searchBox.value = '';
  document.querySelectorAll('.cat-btn').forEach(btn => {
    if (btn.dataset.category === 'All') btn.classList.add('active');
    else btn.classList.remove('active');
  });
  loadProducts();
}

async function addToCartQuick(productId) {
  const user = getUser();
  if (!user) {
    showToast('Please login to add items to your cart', 'error');
    setTimeout(() => {
      window.location.href = '/login.html';
    }, 1000);
    return;
  }

  try {
    await apiFetch('/cart', {
      method: 'POST',
      body: { productId, quantity: 1 }
    });
    showToast('Added to cart successfully!');
    updateCartBadge();
  } catch (err) {
    showToast(err.message, 'error');
  }
}
