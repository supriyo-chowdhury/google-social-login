/* =========================================
   KHOJO APP - VANILLA JAVASCRIPT
   ========================================= */

'use strict';

// ---- STATE ----
let cart = JSON.parse(localStorage.getItem('khojo_cart') || '[]');
let wishlist = JSON.parse(localStorage.getItem('khojo_wishlist') || '[]');
let walletBalance = parseInt(localStorage.getItem('khojo_wallet') || '1250');
let currentPage = 'home';
let pageHistory = [];
let bannerInterval;
let currentBanner = 0;
let selectedPlan = null;
let selectedOperator = 'Jio';
let currentProduct = null;
let currentCategory = null;
let timerInterval;
let productQty = 1;

// ---- PRODUCT DATA ----
const products = {
  chicken: [
    {id:'c1',name:'Chicken Breast',emoji:'🍗',price:220,mrp:280,discount:21,unit:'per kg',desc:'Farm fresh, antibiotic-free chicken breast. Cleaned and ready to cook.'},
    {id:'c2',name:'Whole Chicken',emoji:'🐔',price:180,mrp:220,discount:18,unit:'per kg',desc:'Desi whole chicken, freshly dressed. Best for curries and roasts.'},
    {id:'c3',name:'Chicken Legs',emoji:'🦵',price:160,mrp:200,discount:20,unit:'per kg',desc:'Juicy chicken legs, perfect for grilling or frying.'},
    {id:'c4',name:'Chicken Mince',emoji:'🥩',price:200,mrp:240,discount:17,unit:'per kg',desc:'Freshly minced chicken. Great for kebabs and rolls.'},
  ],
  fish: [
    {id:'f1',name:'Rohu Fish',emoji:'🐟',price:180,mrp:220,discount:18,unit:'per kg',desc:'Fresh river Rohu fish. Best for Bengali fish curry.'},
    {id:'f2',name:'Hilsa Fish',emoji:'🐠',price:650,mrp:750,discount:13,unit:'per kg',desc:'Premium Hilsa (Ilish). A true Bengali delicacy.'},
    {id:'f3',name:'Prawn (Medium)',emoji:'🦐',price:380,mrp:450,discount:16,unit:'per kg',desc:'Fresh medium prawns, cleaned and deveined.'},
    {id:'f4',name:'Catfish (Magur)',emoji:'🐡',price:250,mrp:300,discount:17,unit:'per kg',desc:'Live catfish. Rich in nutrients and protein.'},
  ],
  grocery: [
    {id:'g1',name:'Basmati Rice',emoji:'🍚',price:89,mrp:110,discount:19,unit:'per kg',desc:'Premium aged Basmati rice. Aromatic and long grain.'},
    {id:'g2',name:'Atta (Wheat Flour)',emoji:'🌾',price:55,mrp:70,discount:21,unit:'per 5kg',desc:'Stone-ground whole wheat flour. Fresh and nutritious.'},
    {id:'g3',name:'Toor Dal',emoji:'🫘',price:120,mrp:145,discount:17,unit:'per kg',desc:'Premium quality toor dal. Rich in protein.'},
    {id:'g4',name:'Mustard Oil',emoji:'🫙',price:165,mrp:195,discount:15,unit:'per litre',desc:'Pure cold-pressed mustard oil. Traditional and flavorful.'},
  ],
  medicine: [
    {id:'m1',name:'Paracetamol 500mg',emoji:'💊',price:25,mrp:32,discount:22,unit:'strip of 10',desc:'For fever and mild pain relief. Trusted by doctors.'},
    {id:'m2',name:'Vitamin C 1000mg',emoji:'🍊',price:180,mrp:220,discount:18,unit:'60 tablets',desc:'Daily immunity booster. High potency Vitamin C.'},
    {id:'m3',name:'ORS Sachets',emoji:'🧃',price:45,mrp:55,discount:18,unit:'pack of 5',desc:'Oral rehydration salts. For dehydration and diarrhea.'},
    {id:'m4',name:'Antacid Syrup',emoji:'🍼',price:85,mrp:100,discount:15,unit:'200ml bottle',desc:'Fast relief from acidity and heartburn.'},
  ],
  vegetables: [
    {id:'v1',name:'Potato',emoji:'🥔',price:30,mrp:40,discount:25,unit:'per kg',desc:'Fresh farm potatoes. Great for all Indian dishes.'},
    {id:'v2',name:'Tomato',emoji:'🍅',price:40,mrp:55,discount:27,unit:'per kg',desc:'Ripe, juicy tomatoes. Essential kitchen veggie.'},
    {id:'v3',name:'Onion',emoji:'🧅',price:35,mrp:50,discount:30,unit:'per kg',desc:'Fresh red onions. Strong and aromatic.'},
    {id:'v4',name:'Broccoli',emoji:'🥦',price:60,mrp:80,discount:25,unit:'per 500g',desc:'Fresh green broccoli. High in vitamins and fiber.'},
  ],
  fruits: [
    {id:'fr1',name:'Banana',emoji:'🍌',price:40,mrp:55,discount:27,unit:'per dozen',desc:'Sweet, ripe Robusta bananas. Energy-packed snack.'},
    {id:'fr2',name:'Apple (Shimla)',emoji:'🍎',price:180,mrp:220,discount:18,unit:'per kg',desc:'Crisp Shimla apples. A healthy daily habit.'},
    {id:'fr3',name:'Mango (Alphonso)',emoji:'🥭',price:350,mrp:420,discount:17,unit:'per dozen',desc:'Premium Alphonso mangoes. The king of fruits.'},
    {id:'fr4',name:'Papaya',emoji:'🍑',price:60,mrp:80,discount:25,unit:'per piece',desc:'Fresh ripe papaya. Great for digestion.'},
  ],
  dairy: [
    {id:'d1',name:'Full Cream Milk',emoji:'🥛',price:62,mrp:68,discount:9,unit:'per litre',desc:'Fresh pasteurized full cream milk. Delivered daily.'},
    {id:'d2',name:'Paneer',emoji:'🧀',price:320,mrp:380,discount:16,unit:'per kg',desc:'Fresh soft paneer. Made from pure cow milk.'},
    {id:'d3',name:'Butter (Amul)',emoji:'🧈',price:55,mrp:62,discount:11,unit:'100g'},
    {id:'d4',name:'Curd (Dahi)',emoji:'🍶',price:30,mrp:38,discount:21,unit:'500g',desc:'Fresh and thick natural curd. Probiotic-rich.'},
  ],
  bakery: [
    {id:'b1',name:'Brown Bread',emoji:'🍞',price:45,mrp:55,discount:18,unit:'per loaf',desc:'Whole wheat brown bread. High fiber and healthy.'},
    {id:'b2',name:'Croissant',emoji:'🥐',price:35,mrp:45,discount:22,unit:'each',desc:'Buttery French croissant. Baked fresh every morning.'},
    {id:'b3',name:'Cake Slice',emoji:'🎂',price:80,mrp:100,discount:20,unit:'per slice',desc:'Moist chocolate cake slice. A daily indulgence.'},
    {id:'b4',name:'Bun (Pav)',emoji:'🫓',price:20,mrp:25,discount:20,unit:'pack of 6',desc:'Soft dinner rolls. Perfect for vada pav and burgers.'},
  ],
};

// ---- INIT ----
window.addEventListener('load', () => {
  // Load theme
  const savedTheme = localStorage.getItem('khojo_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeUI();

  // Check if logged in
  const isLoggedIn = localStorage.getItem('khojo_logged_in');

  // Splash screen
  setTimeout(() => {
    document.getElementById('splash').style.opacity = '0';
    document.getElementById('splash').style.transition = 'opacity 0.5s';
    setTimeout(() => {
      document.getElementById('splash').style.display = 'none';
      if (isLoggedIn) {
        showMainApp();
      } else {
        document.getElementById('loginPage').style.display = 'block';
      }
    }, 500);
  }, 2800);

  updateCartBadge();
  startBannerSlider();
});

// ---- SPLASH & LOGIN ----
function showMainApp() {
  document.getElementById('loginPage').style.display = 'none';
  document.getElementById('mainApp').style.display = 'block';
  showPage('home');
  updateCartBadge();
}

function sendOTP() {
  const mobile = document.getElementById('mobileInput').value.trim();
  if (mobile.length !== 10 || isNaN(mobile)) {
    showToast('Enter a valid 10-digit mobile number', 'error');
    return;
  }
  document.getElementById('otpMobile').textContent = '+91 ' + mobile;
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('otpForm').style.display = 'block';
  startTimer();
  showToast('OTP sent to +91 ' + mobile, 'success');
}

function startTimer() {
  let t = 30;
  document.getElementById('timer').textContent = t;
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    t--;
    document.getElementById('timer').textContent = t;
    if (t <= 0) {
      clearInterval(timerInterval);
      document.getElementById('timer').parentElement.innerHTML = '<a href="#" onclick="resendOTP();return false;" style="color:var(--primary);font-weight:800">Resend OTP</a>';
    }
  }, 1000);
}

function resendOTP() {
  showToast('OTP resent!', 'success');
  startTimer();
}

function otpNext(input, num) {
  const boxes = document.querySelectorAll('.otp-box');
  if (input.value && num < 6) boxes[num].focus();
  if (num === 6) {
    const otp = Array.from(boxes).map(b => b.value).join('');
    if (otp.length === 6) setTimeout(verifyOTP, 200);
  }
}

function verifyOTP() {
  const boxes = document.querySelectorAll('.otp-box');
  const otp = Array.from(boxes).map(b => b.value).join('');
  if (otp.length < 6) {
    showToast('Enter complete 6-digit OTP', 'error');
    return;
  }
  showToast('Login successful! Welcome to KHOJO 🎉', 'success');
  localStorage.setItem('khojo_logged_in', 'true');
  setTimeout(showMainApp, 1000);
}

function googleLogin() {
  showToast('Logging in with Google...', 'info');
  localStorage.setItem('khojo_logged_in', 'true');
  setTimeout(showMainApp, 1500);
}

function logout() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('khojo_logged_in');
    document.getElementById('mainApp').style.display = 'none';
    document.getElementById('loginPage').style.display = 'block';
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('otpForm').style.display = 'none';
    document.getElementById('mobileInput').value = '';
    showToast('Logged out successfully', 'success');
  }
}

// ---- THEME ----
function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('khojo_theme', next);
  updateThemeUI();
}

function updateThemeUI() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const icon = document.getElementById('themeIcon');
  if (icon) icon.className = isDark ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
  const sw = document.getElementById('themeSwitch');
  if (sw) isDark ? sw.classList.add('on') : sw.classList.remove('on');
}

// ---- PAGE NAVIGATION ----
function showPage(page, param) {
  // Hide all pages
  document.querySelectorAll('.app-page').forEach(p => p.classList.remove('active'));

  // Update nav
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const pageMap = {
    home: {el:'homePage', nav:'nav-home'},
    search: {el:'searchPage', nav:'nav-search'},
    cart: {el:'cartPage', nav:'nav-cart'},
    wallet: {el:'walletPage', nav:'nav-wallet'},
    profile: {el:'profilePage', nav:'nav-profile'},
    category: {el:'categoryPage', nav:null},
    product: {el:'productPage', nav:null},
    recharge: {el:'rechargePage', nav:null},
    orderTrack: {el:'orderTrackPage', nav:null},
    orders: {el:'ordersPage', nav:null},
    coupons: {el:'couponsPage', nav:null},
    notifications: {el:'notificationsPage', nav:null},
  };

  const target = pageMap[page];
  if (!target) return;

  const el = document.getElementById(target.el);
  if (!el) return;

  el.classList.add('active');
  el.scrollTop = 0;
  if (target.nav) {
    const nav = document.getElementById(target.nav);
    if (nav) nav.classList.add('active');
  }

  pageHistory.push(currentPage);
  currentPage = page;

  // Show/hide header
  const header = document.getElementById('appHeader');
  const mainPages = ['home','search','cart','wallet','profile'];
  if (header) header.style.display = mainPages.includes(page) ? 'block' : 'none';

  // Handle page-specific actions
  if (page === 'cart') renderCart();
  if (page === 'category' && param) loadCategory(param);
  if (page === 'wallet') document.getElementById('walletBalance').textContent = walletBalance.toLocaleString();

  // Show/hide floating cart
  const fc = document.getElementById('floatingCart');
  if (fc) {
    if (page === 'category' || page === 'product') {
      if (cart.length > 0) fc.style.display = 'flex';
      else fc.style.display = 'none';
    } else {
      fc.style.display = 'none';
    }
  }

  updateThemeUI();
}

function goBack() {
  const prev = pageHistory.pop() || 'home';
  currentPage = '';
  showPage(prev);
  pageHistory.pop(); // remove the duplicate push
}

// ---- BANNER SLIDER ----
function startBannerSlider() {
  bannerInterval = setInterval(() => {
    currentBanner = (currentBanner + 1) % 4;
    moveBanner();
  }, 3500);
}

function moveBanner() {
  const track = document.getElementById('bannerTrack');
  if (track) track.style.transform = `translateX(-${currentBanner * 100}%)`;
  const dots = document.querySelectorAll('.dot');
  dots.forEach((d,i) => d.classList.toggle('active', i === currentBanner));
}

// Touch support for banner
let touchStartX = 0;
document.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, {passive:true});
document.addEventListener('touchend', e => {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50 && document.getElementById('bannerTrack')) {
    if (diff > 0) currentBanner = Math.min(currentBanner + 1, 3);
    else currentBanner = Math.max(currentBanner - 1, 0);
    moveBanner();
    clearInterval(bannerInterval);
    startBannerSlider();
  }
}, {passive:true});

// ---- SEARCH ----
function searchProducts(query) {
  const sugg = document.getElementById('searchSuggestions');
  const results = document.getElementById('searchResults');
  if (!query.trim()) {
    sugg.style.display = 'block';
    results.style.display = 'none';
    return;
  }
  sugg.style.display = 'none';
  results.style.display = 'block';

  const q = query.toLowerCase();
  let found = [];
  Object.entries(products).forEach(([cat, items]) => {
    items.forEach(item => {
      if (item.name.toLowerCase().includes(q) || cat.includes(q)) {
        found.push({...item, cat});
      }
    });
  });

  if (found.length === 0) {
    results.innerHTML = `<div class="no-results"><i class="bi bi-search"></i><p>No results for "${query}"</p><p style="font-size:0.8rem;margin-top:4px">Try different keywords</p></div>`;
    return;
  }
  results.innerHTML = `<p class="suggestions-title">${found.length} results for "${query}"</p><div class="search-results-grid">${found.map(p => productCardHTML(p)).join('')}</div>`;
}

function doSearch(term) {
  document.getElementById('searchInput').value = term;
  searchProducts(term);
}

// ---- CATEGORIES ----
function loadCategory(cat) {
  currentCategory = cat;
  const names = {chicken:'🍗 Chicken',fish:'🐟 Fish',grocery:'🛒 Grocery',medicine:'💊 Medicine',vegetables:'🥦 Vegetables',fruits:'🍎 Fruits',dairy:'🥛 Dairy Products',bakery:'🥐 Bakery'};
  const title = document.getElementById('categoryTitle');
  if (title) title.textContent = names[cat] || cat;

  const container = document.getElementById('categoryProducts');
  if (!container) return;

  const items = products[cat] || [];
  if (items.length === 0) {
    container.innerHTML = '<div class="no-results"><i class="bi bi-bag-x"></i><p>No products found</p></div>';
    return;
  }
  container.innerHTML = `<div class="products-grid">${items.map(p => productCardHTML(p)).join('')}</div>`;
}

function productCardHTML(p) {
  const inCart = cart.find(c => c.id === p.id);
  const inWish = wishlist.includes(p.id);
  return `
  <div class="product-card" onclick="showProductDetail('${p.id}','${p.cat||currentCategory}')">
    <div class="product-img" style="background:linear-gradient(135deg,var(--bg2),var(--bg))">
      <span>${p.emoji}</span>
      ${p.discount ? `<div class="product-discount">${p.discount}% OFF</div>` : ''}
      <button class="wishlist-btn" onclick="event.stopPropagation();toggleWishlistItem('${p.id}')" id="wb-${p.id}">
        <i class="bi bi-heart${inWish?'-fill':''}" style="color:${inWish?'#ef4444':'#ccc'}"></i>
      </button>
    </div>
    <div class="product-info">
      <div class="product-name">${p.name}</div>
      <div>
        <span class="product-price">₹${p.price}</span>
        <span class="product-mrp">₹${p.mrp}</span>
      </div>
      <div style="font-size:0.68rem;color:var(--text3);margin-bottom:6px">${p.unit||''}</div>
      ${inCart ? qtyControlHTML(p.id, inCart.qty) : `<button class="add-cart-btn" onclick="event.stopPropagation();addToCart('${p.id}','${p.cat||currentCategory}')">+ Add</button>`}
    </div>
  </div>`;
}

function qtyControlHTML(id, qty) {
  return `<div class="qty-control">
    <button class="qty-btn" onclick="event.stopPropagation();changeQty('${id}',-1)">−</button>
    <span class="qty-num">${qty}</span>
    <button class="qty-btn" onclick="event.stopPropagation();changeQty('${id}',1)">+</button>
  </div>`;
}

// ---- PRODUCT DETAIL ----
function showProductDetail(id, cat) {
  currentCategory = cat || currentCategory;
  const catProducts = products[currentCategory] || [];
  const p = catProducts.find(x => x.id === id);
  if (!p) return;
  currentProduct = p;
  productQty = 1;

  const container = document.getElementById('productDetail');
  if (container) {
    container.innerHTML = `
    <div class="product-detail-wrap">
      <div class="product-detail-img">${p.emoji}</div>
      <div class="product-detail-content">
        <div class="product-detail-name">${p.name}</div>
        <div>
          <span class="product-detail-price">₹${p.price}</span>
          <span class="product-detail-mrp">₹${p.mrp}</span>
          ${p.discount ? `<span class="product-discount" style="position:static;margin-left:8px;border-radius:6px">${p.discount}% OFF</span>` : ''}
        </div>
        <div style="font-size:0.82rem;color:var(--text3);margin-top:4px">${p.unit||''}</div>
        <div class="product-detail-desc">${p.desc || 'Fresh and high-quality product delivered straight to your door.'}</div>
        <div class="qty-selector">
          <label>Quantity:</label>
          <div class="qty-selector-btns">
            <button class="qty-selector-btn" onclick="detailQty(-1)">−</button>
            <span class="qty-selector-num" id="detailQtyNum">1</span>
            <button class="qty-selector-btn" onclick="detailQty(1)">+</button>
          </div>
        </div>
        <div class="product-actions">
          <button class="btn-add-cart" onclick="addToCartFromDetail()">Add to Cart</button>
          <button class="btn-buy-now" onclick="buyNow()">Buy Now</button>
        </div>
      </div>
    </div>`;
  }

  // Update wishlist icon
  const wi = document.getElementById('wishlistIcon');
  if (wi) {
    wi.className = wishlist.includes(id) ? 'bi bi-heart-fill' : 'bi bi-heart';
    wi.style.color = wishlist.includes(id) ? '#ef4444' : '';
  }

  showPage('product');
}

function detailQty(change) {
  productQty = Math.max(1, productQty + change);
  const el = document.getElementById('detailQtyNum');
  if (el) el.textContent = productQty;
}

function addToCartFromDetail() {
  if (!currentProduct) return;
  for (let i = 0; i < productQty; i++) addToCartItem(currentProduct);
  showToast(`${currentProduct.name} added to cart!`, 'success');
  updateCartBadge();
  updateFloatingCart();
}

function buyNow() {
  addToCartFromDetail();
  showPage('cart');
}

// ---- CART ----
function addToCart(id, cat) {
  const catProducts = products[cat || currentCategory] || [];
  const p = catProducts.find(x => x.id === id);
  if (!p) return;
  addToCartItem(p);
  showToast(`${p.name} added!`, 'success');
  updateCartBadge();
  updateFloatingCart();
  // Re-render product grid to show qty control
  if (currentPage === 'category') loadCategory(currentCategory);
}

function addToCartItem(p) {
  const existing = cart.find(c => c.id === p.id);
  if (existing) { existing.qty++; }
  else { cart.push({...p, qty:1}); }
  saveCart();
}

function changeQty(id, change) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += change;
  if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
  saveCart();
  updateCartBadge();
  updateFloatingCart();
  if (currentPage === 'category') loadCategory(currentCategory);
  if (currentPage === 'cart') renderCart();
}

function saveCart() {
  localStorage.setItem('khojo_cart', JSON.stringify(cart));
}

function updateCartBadge() {
  const total = cart.reduce((a,c) => a + c.qty, 0);
  const badge = document.getElementById('cartBadge');
  if (badge) badge.textContent = total;
  const count2 = document.getElementById('cartCount2');
  if (count2) count2.textContent = total + ' items';
}

function updateFloatingCart() {
  const fc = document.getElementById('floatingCart');
  if (!fc) return;
  if ((currentPage === 'category' || currentPage === 'product') && cart.length > 0) {
    fc.style.display = 'flex';
    const totalItems = cart.reduce((a,c) => a + c.qty, 0);
    const totalAmt = cart.reduce((a,c) => a + c.qty * c.price, 0);
    document.getElementById('floatingCartCount').textContent = totalItems + ' items';
    document.getElementById('floatingCartAmt').textContent = '₹' + totalAmt;
  } else {
    fc.style.display = 'none';
  }
}

function renderCart() {
  const container = document.getElementById('cartContent');
  if (!container) return;
  const count2 = document.getElementById('cartCount2');
  const total = cart.reduce((a,c) => a + c.qty, 0);
  if (count2) count2.textContent = total + ' items';

  if (cart.length === 0) {
    container.innerHTML = `<div class="no-results" style="padding:60px 20px">
      <i class="bi bi-bag-x" style="font-size:4rem;margin-bottom:16px;display:block;color:var(--text3)"></i>
      <p style="font-size:1rem;font-weight:800;color:var(--text2)">Your cart is empty</p>
      <p style="font-size:0.85rem;color:var(--text3);margin-top:6px">Add items to get started</p>
      <button class="btn-primary-modern" style="margin-top:20px" onclick="showPage('home')">Start Shopping</button>
    </div>`;
    return;
  }

  const subtotal = cart.reduce((a,c) => a + c.qty * c.price, 0);
  const delivery = subtotal > 300 ? 0 : 30;
  const discount = Math.round(subtotal * 0.05);
  const finalTotal = subtotal + delivery - discount;

  container.innerHTML = `
  <div class="cart-content-wrap">
    <div class="cart-items-list">
      ${cart.map(item => `
      <div class="cart-item" id="cart-item-${item.id}">
        <div class="cart-item-img">${item.emoji}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">₹${item.price * item.qty}</div>
          <div style="font-size:0.72rem;color:var(--text3)">₹${item.price} × ${item.qty}</div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:8px">
          <div class="qty-control" style="width:90px">
            <button class="qty-btn" onclick="changeQty('${item.id}',-1)">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn" onclick="changeQty('${item.id}',1)">+</button>
          </div>
          <button class="cart-remove" onclick="changeQty('${item.id}',-99)"><i class="bi bi-trash3-fill"></i></button>
        </div>
      </div>`).join('')}
    </div>
    
    <div class="coupon-apply">
      <i class="bi bi-ticket-perforated-fill" style="color:var(--primary)"></i>
      <input type="text" id="couponInput" placeholder="Enter coupon code">
      <button onclick="applyCoupon()">Apply</button>
    </div>
    
    <div class="cart-summary">
      <h6 style="margin-bottom:12px;font-size:0.92rem">Order Summary</h6>
      <div class="sum-row"><span>Subtotal</span><span>₹${subtotal}</span></div>
      <div class="sum-row discount"><span>🎁 KHOJO Discount (5%)</span><span>-₹${discount}</span></div>
      <div class="sum-row"><span>Delivery Charge</span><span>${delivery === 0 ? '<span style="color:var(--secondary)">FREE</span>' : '₹'+delivery}</span></div>
      ${delivery === 0 ? '<div class="sum-row" style="font-size:0.72rem;color:var(--secondary)"><span>✅ Free delivery on orders above ₹300</span><span></span></div>' : ''}
      <div class="sum-row total"><span>Total Amount</span><span>₹${finalTotal}</span></div>
    </div>
    
    <div style="background:var(--bg2);border-radius:12px;padding:12px;margin-bottom:14px;border:1px solid var(--border)">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
        <i class="bi bi-geo-alt-fill" style="color:var(--primary)"></i>
        <strong style="font-size:0.85rem">Deliver to</strong>
      </div>
      <p style="font-size:0.82rem;color:var(--text2);margin:0">Park Street, Kolkata - 700016, West Bengal</p>
    </div>
    
    <button class="btn-primary-modern w-100" onclick="placeOrder(${finalTotal})">
      <i class="bi bi-bag-check-fill me-2"></i>Place Order · ₹${finalTotal}
    </button>
    <button class="btn-google w-100 mt-2" onclick="payWithWallet(${finalTotal})">
      💰 Pay with Wallet · ₹${walletBalance.toLocaleString()} available
    </button>
  </div>`;
}

function placeOrder(amount) {
  if (walletBalance >= amount) {
    walletBalance -= amount;
    localStorage.setItem('khojo_wallet', walletBalance);
  }
  cart = [];
  saveCart();
  updateCartBadge();
  showToast('Order placed successfully! 🎉', 'success');
  setTimeout(() => showPage('orderTrack'), 800);
}

function payWithWallet(amount) {
  if (walletBalance < amount) {
    showToast('Insufficient wallet balance. Please add money.', 'error');
    return;
  }
  walletBalance -= amount;
  localStorage.setItem('khojo_wallet', walletBalance);
  cart = [];
  saveCart();
  updateCartBadge();
  showToast('Paid with wallet! ₹' + amount + ' deducted. 🎉', 'success');
  setTimeout(() => showPage('orderTrack'), 800);
}

function applyCoupon() {
  const code = (document.getElementById('couponInput')?.value || '').trim().toUpperCase();
  const valid = ['KHOJO50','FIRST100','RECHARGE5','MEDS20'];
  if (valid.includes(code)) {
    showToast(`Coupon ${code} applied! 🎉`, 'success');
  } else {
    showToast('Invalid or expired coupon code', 'error');
  }
}

// ---- RECHARGE ----
function detectOperator(num) {
  if (num.length >= 3) {
    // operator prefix map (unused variable removed below)
    let detected = 'Jio';
    const prefix = num.substring(0,2);
    if (['70','80','81','82'].includes(prefix)) detected = 'Airtel';
    else if (['63','85','86'].includes(prefix)) detected = 'Vi';
    else if (['94','78'].includes(prefix)) detected = 'BSNL';
    
    const det = document.getElementById('operatorDetect');
    const badge = document.getElementById('opBadge');
    const circle = document.getElementById('opCircle');
    if (det) det.style.display = 'flex';
    if (badge) badge.textContent = detected;
    if (circle) circle.textContent = 'West Bengal';
    selectedOperator = detected;
    
    // Update operator grid
    document.querySelectorAll('.op-item').forEach(el => {
      el.classList.toggle('active', el.querySelector('span:last-child')?.textContent === detected);
    });
  }
}

function selectOp(el, name) {
  selectedOperator = name;
  document.querySelectorAll('.op-item').forEach(e => e.classList.remove('active'));
  el.classList.add('active');
}

function selectPlan(el, price) {
  selectedPlan = price;
  document.querySelectorAll('.plan-item').forEach(e => e.classList.remove('selected'));
  el.classList.add('selected');
  const ca = document.getElementById('customAmount');
  if (ca) ca.value = price;
}

function proceedRecharge() {
  const num = document.getElementById('rechargeNum')?.value;
  const amount = document.getElementById('customAmount')?.value || selectedPlan;
  
  if (!num || num.length !== 10) { showToast('Enter a valid mobile number', 'error'); return; }
  if (!amount) { showToast('Select a plan or enter amount', 'error'); return; }
  
  const cashback = Math.round(amount * 0.05);
  walletBalance += cashback;
  localStorage.setItem('khojo_wallet', walletBalance);
  showToast(`✅ Recharge of ₹${amount} successful! +₹${cashback} cashback added.`, 'success');
}

// ---- WISHLIST ----
function toggleWishlistItem(id) {
  const idx = wishlist.indexOf(id);
  if (idx >= 0) {
    wishlist.splice(idx, 1);
    showToast('Removed from wishlist', 'info');
  } else {
    wishlist.push(id);
    showToast('Added to wishlist ❤️', 'success');
  }
  localStorage.setItem('khojo_wishlist', JSON.stringify(wishlist));
  
  const btn = document.getElementById('wb-' + id);
  if (btn) {
    const i = btn.querySelector('i');
    if (i) {
      const inWish = wishlist.includes(id);
      i.className = inWish ? 'bi bi-heart-fill' : 'bi bi-heart';
      i.style.color = inWish ? '#ef4444' : '#ccc';
    }
  }
}

function toggleWishlist() {
  if (currentProduct) toggleWishlistItem(currentProduct.id);
  const wi = document.getElementById('wishlistIcon');
  if (wi && currentProduct) {
    const inWish = wishlist.includes(currentProduct.id);
    wi.className = inWish ? 'bi bi-heart-fill' : 'bi bi-heart';
    wi.style.color = inWish ? '#ef4444' : '';
  }
}

// ---- WALLET ----
function addMoney() {
  document.getElementById('addMoneyModal').style.display = 'flex';
}

function setAmount(amt) {
  document.getElementById('addAmountInput').value = amt;
}

function confirmAddMoney() {
  const amt = parseInt(document.getElementById('addAmountInput')?.value);
  if (!amt || amt < 10) { showToast('Enter a valid amount (min ₹10)', 'error'); return; }
  walletBalance += amt;
  localStorage.setItem('khojo_wallet', walletBalance);
  document.getElementById('walletBalance').textContent = walletBalance.toLocaleString();
  closeModal('addMoneyModal');
  showToast(`₹${amt} added to your wallet! 💰`, 'success');
}

function closeModal(id) {
  document.getElementById(id).style.display = 'none';
}

function closeModalBg(e, id) {
  if (e.target === document.getElementById(id)) closeModal(id);
}

// ---- COUPONS ----
function copyCoupon(code) {
  navigator.clipboard?.writeText(code).catch(() => {});
  showToast(`Coupon "${code}" copied! 📋`, 'success');
}

// ---- TOAST NOTIFICATIONS ----
function showToast(msg, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = {success:'✅', error:'❌', info:'ℹ️', warning:'⚠️'};
  const toast = document.createElement('div');
  toast.className = `toast-msg ${type}`;
  toast.innerHTML = `<span>${icons[type] || '✅'}</span><span>${msg}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('out');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// ---- OTP Timer fallback ----
// Make sure timer element displays correctly
