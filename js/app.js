// Shared app.js for all pages (products page is the main view)
// Products (10 items, Unsplash images)
const PRODUCTS = [
  { id: 1, title: "Wireless Headphones", category: "Electronics", price: 2499, rating: 4.5, img: "https://m.media-amazon.com/images/I/61+R5rOj9+L._SL1500_.jpg" , stock: 10 },
  { id: 2, title: "Running Shoes", category: "Sports", price: 3499, rating: 4.2, img: "https://img.tatacliq.com/images/i23//437Wx649H/MP000000026108939_437Wx649H_202504141448242.jpeg", stock: 5 },
  { id: 3, title: "Coffee Maker", category: "Home", price: 2999, rating: 4.0, img: "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=800&q=80", stock: 6 },
  { id: 4, title: "Smart Watch", category: "Electronics", price: 5999, rating: 4.7, img: "https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?auto=format&fit=crop&w=800&q=80", stock: 7 },
  { id: 5, title: "Yoga Mat", category: "Sports", price: 799, rating: 4.1, img: "https://cdn.fcglcdn.com/brainbees/images/products/zoom/20395060a.webp", stock: 15 },
  { id: 6, title: "Mountain Bicycle", category: "Sports", price: 16999, rating: 4.6, img: "https://images.unsplash.com/photo-1509395176047-4a66953fd231?auto=format&fit=crop&w=800&q=80", stock: 3 },
  { id: 7, title: "Bluetooth Speaker", category: "Electronics", price: 1499, rating: 4.3, img: "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&w=800&q=80", stock: 20 },
  { id: 8, title: "Gaming Keyboard", category: "Electronics", price: 2499, rating: 4.4, img: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80", stock: 8 },
  { id: 9, title: "Office Chair", category: "Home", price: 4999, rating: 4.1, img: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80", stock: 12 },
  { id: 10, title: "DSLR Camera", category: "Electronics", price: 45999, rating: 4.8, img: "https://tse1.mm.bing.net/th/id/OIP.2QnGpNHr3ce__Wa7fhORQQHaE7?w=720&h=479&rs=1&pid=ImgDetMain&o=7&rm=3", stock: 4 }
];

// DOM refs (guarded — code runs only if element exists)
const productsEl = document.getElementById('products');
const filterCategory = document.getElementById('filterCategory');
const filterPrice = document.getElementById('filterPrice');
const inStock = document.getElementById('inStock');
const resetFilters = document.getElementById('resetFilters');
const sortBy = document.getElementById('sortBy');
const resultsInfo = document.getElementById('resultsInfo');
const searchInput = document.getElementById('search');

const cartToggle = document.getElementById('cartToggle');
const cartPanel = document.getElementById('cartPanel');
const cartItemsEl = document.getElementById('cartItems');
const cartCountEl = document.getElementById('cartCount');
const cartTotalEl = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');

const cartPageItems = document.getElementById('cartPageItems');
const cartTotalPage = document.getElementById('cartTotalPage');
const checkoutBtnPage = document.getElementById('checkoutBtnPage');

const themeToggle = document.getElementById('themeToggle');

// State
let state = {
  products: PRODUCTS.slice(),
  cart: JSON.parse(localStorage.getItem('capstone_cart') || '[]'),
  filters: { category: 'all', maxPrice: null, inStockOnly: false, q: '' },
  sort: 'default'
};

// Init
document.addEventListener('DOMContentLoaded', () => {
  populateCategories();
  bindEvents();
  renderProducts();
  renderCart();
  applyThemeFromPref();
  setupImageLazyLoading();
});

// Populate categories
function populateCategories(){
  if(!filterCategory) return;
  const cats = ['all', ...new Set(state.products.map(p => p.category))];
  filterCategory.innerHTML = '';
  cats.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c.charAt(0).toUpperCase() + c.slice(1);
    filterCategory.appendChild(opt);
  });
}

// Events
function bindEvents(){
  if(filterCategory) filterCategory.addEventListener('change', () => { state.filters.category = filterCategory.value; renderProducts(); });
  if(filterPrice) filterPrice.addEventListener('input', () => { state.filters.maxPrice = filterPrice.value ? Number(filterPrice.value) : null; renderProducts(); });
  if(inStock) inStock.addEventListener('change', () => { state.filters.inStockOnly = inStock.checked; renderProducts(); });
  if(resetFilters) resetFilters.addEventListener('click', () => { if(filterCategory) filterCategory.value='all'; if(filterPrice) filterPrice.value=''; if(inStock) inStock.checked=false; state.filters={category:'all',maxPrice:null,inStockOnly:false,q:''}; renderProducts(); });
  if(sortBy) sortBy.addEventListener('change', () => { state.sort = sortBy.value; renderProducts(); });
  if(searchInput) searchInput.addEventListener('input', debounce((e)=>{ state.filters.q = e.target.value.trim().toLowerCase(); renderProducts(); }, 250));

  if(cartToggle) cartToggle.addEventListener('click', ()=> toggleCart());
  if(checkoutBtn) checkoutBtn.addEventListener('click', ()=> { alert('Checkout demo — this is a mock app.'); });
  if(checkoutBtnPage) checkoutBtnPage.addEventListener('click', ()=> { alert('Checkout demo — this is a mock app.'); });

  if(themeToggle) themeToggle.addEventListener('click', toggleTheme);
}

// Render products
function renderProducts() {
  if(!productsEl) return;
  let list = state.products.slice();

  if(state.filters.category && state.filters.category !== 'all') list = list.filter(p => p.category === state.filters.category);
  if(state.filters.maxPrice != null) list = list.filter(p => p.price <= state.filters.maxPrice);
  if(state.filters.inStockOnly) list = list.filter(p => p.stock > 0);
  if(state.filters.q) list = list.filter(p => p.title.toLowerCase().includes(state.filters.q));

  if(state.sort === 'price-asc') list.sort((a,b)=>a.price-b.price);
  if(state.sort === 'price-desc') list.sort((a,b)=>b.price-a.price);
  if(state.sort === 'rating-desc') list.sort((a,b)=>b.rating-a.rating);

  if(resultsInfo) resultsInfo.textContent = `${list.length} product(s) found`;

  productsEl.innerHTML = '';
  const frag = document.createDocumentFragment();

  list.forEach(p => {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <img data-src="${p.img}" alt="${escapeHtml(p.title)}" loading="lazy" />
      <h4>${escapeHtml(p.title)}</h4>
      <div class="meta">₹${p.price.toFixed ? p.price.toFixed(2) : p.price} • ⭐${p.rating} • ${p.stock>0? 'In stock':'Out of stock'}</div>
      <div class="row">
        <button class="btn add" data-id="${p.id}" ${p.stock===0 ? 'disabled' : ''}>Add to cart</button>
        <small style="color:var(--muted)">${p.category}</small>
      </div>
    `;
    frag.appendChild(card);
  });

  productsEl.appendChild(frag);

  // bind add-to-cart
  productsEl.querySelectorAll('.add').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = Number(btn.getAttribute('data-id'));
      addToCart(id);
    });
  });

  observeImages();
}

// Cart functions
function addToCart(productId){
  const prod = state.products.find(p=>p.id===productId);
  if(!prod || prod.stock===0) return alert('Product not available');
  const existing = state.cart.find(i=>i.id===productId);
  if(existing){ existing.qty += 1; } else { state.cart.push({ id: productId, qty: 1 }); }
  saveCart();
  renderCart();
  animateCartCount();
}

function renderCart(){
  if(!cartItemsEl) return;
  cartItemsEl.innerHTML = '';
  let total = 0;
  const frag = document.createDocumentFragment();

  state.cart.forEach(item => {
    const p = state.products.find(x=>x.id===item.id);
    const li = document.createElement('li');
    li.innerHTML = `${escapeHtml(p.title)} <span>₹${(p.price*item.qty).toFixed(2)}</span>
      <div>
        <button class="cart-dec" data-id="${item.id}">-</button>
        <span>${item.qty}</span>
        <button class="cart-inc" data-id="${item.id}">+</button>
        <button class="cart-rem" data-id="${item.id}">Remove</button>
      </div>`;
    frag.appendChild(li);
    total += p.price * item.qty;
  });

  cartItemsEl.appendChild(frag);
  if(cartTotalEl) cartTotalEl.textContent = total.toFixed(2);
  if(cartCountEl) cartCountEl.textContent = state.cart.reduce((s,i)=>s+i.qty,0);

  // bind cart buttons
  cartItemsEl.querySelectorAll('.cart-inc').forEach(b=> b.addEventListener('click', ()=> { updateQty(b.dataset.id, 1); }));
  cartItemsEl.querySelectorAll('.cart-dec').forEach(b=> b.addEventListener('click', ()=> { updateQty(b.dataset.id, -1); }));
  cartItemsEl.querySelectorAll('.cart-rem').forEach(b=> { b.addEventListener('click', ()=> { removeFromCart(Number(b.dataset.id)); }); });

  // also update cart page if present
  renderCartPage();
}

function renderCartPage(){
  if(!cartPageItems) return;
  cartPageItems.innerHTML = '';
  let total = 0;
  const frag = document.createDocumentFragment();
  state.cart.forEach(item => {
    const p = state.products.find(x=>x.id===item.id);
    const div = document.createElement('div');
    div.className = 'cart-page-item';
    div.innerHTML = `
      <div><strong>${escapeHtml(p.title)}</strong></div>
      <div>₹${(p.price*item.qty).toFixed(2)} • Qty: ${item.qty}</div>
      <div style="margin:6px 0">
        <button class="btn" onclick="updateQty(${item.id}, -1)">-</button>
        <button class="btn" onclick="updateQty(${item.id}, 1)">+</button>
        <button class="btn" onclick="removeFromCart(${item.id})">Remove</button>
      </div>
    `;
    frag.appendChild(div);
    total += p.price * item.qty;
  });
  cartPageItems.appendChild(frag);
  if(cartTotalPage) cartTotalPage.textContent = total.toFixed(2);
}

// update qty
function updateQty(id, delta){
  id = Number(id);
  const item = state.cart.find(i=>i.id===id);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0) removeFromCart(id);
  saveCart();
  renderCart();
}

// remove
function removeFromCart(id){
  state.cart = state.cart.filter(i=>i.id !== id);
  saveCart();
  renderCart();
}

function saveCart(){
  localStorage.setItem('capstone_cart', JSON.stringify(state.cart));
}

// toggle cart panel
function toggleCart(){
  if(!cartPanel) return;
  const hidden = cartPanel.hasAttribute('hidden');
  if(hidden){ cartPanel.removeAttribute('hidden'); } else { cartPanel.setAttribute('hidden',''); }
}

// animate count
function animateCartCount(){
  if(!cartCountEl) return;
  cartCountEl.style.transform = 'scale(1.2)';
  setTimeout(()=> cartCountEl.style.transform = '', 200);
}

// lazy loading images
let observer;
function setupImageLazyLoading(){
  if('IntersectionObserver' in window){
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if(entry.isIntersecting){
          const img = entry.target;
          const src = img.getAttribute('data-src');
          if(src){ img.src = src; img.removeAttribute('data-src'); }
          observer.unobserve(img);
        }
      });
    }, { rootMargin: "200px" });
  }
  observeImages();
}

function observeImages(){
  const imgs = document.querySelectorAll('img[data-src]');
  imgs.forEach(img => {
    if(!observer){
      img.src = img.getAttribute('data-src');
      img.removeAttribute('data-src');
    } else {
      observer.observe(img);
    }
  });
}

// debounce
function debounce(fn, wait){
  let t;
  return function(...args){ clearTimeout(t); t = setTimeout(()=> fn.apply(this,args), wait); };
}

function escapeHtml(s = ''){
  return String(s).replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

// theme
function applyThemeFromPref(){
  const pref = localStorage.getItem('capstone_theme') || 'light';
  setTheme(pref);
}

function toggleTheme(){
  const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  setTheme(next);
  localStorage.setItem('capstone_theme', next);
}
function setTheme(t){
  if(t === 'dark') document.documentElement.setAttribute('data-theme','dark');
  else document.documentElement.removeAttribute('data-theme');
}

// fallbacks
if(!CSS.supports('display','grid')) document.documentElement.classList.add('no-grid');

// hydrate cart count on load
(function loadCartState(){
  state.cart = JSON.parse(localStorage.getItem('capstone_cart') || '[]');
  if(cartCountEl) cartCountEl.textContent = state.cart.reduce((s,i)=>s+i.qty,0);
  renderCartPage();
})();
