const CATEGORIES = ["Men", "Women", "Kids", "Beauty", "Footwear", "Accessories", "Ethnic Wear", "Sportswear"];
const BRANDS = ["Benares Loom", "Urban Nawab", "Raasa", "Studio BF", "Kaya Glow", "Metro Mode", "Lil Champs", "Stride Street", "House of Aira", "Velvet Run"];
const COLORS = ["Black", "Ivory", "Maroon", "Navy", "Gold", "Pink", "Green", "Blue", "Brown", "White"];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "UK 6", "UK 7", "UK 8", "Free"];
const colorMap = { Black: "#151515", Ivory: "#f6ead7", Maroon: "#8b1238", Navy: "#18234f", Gold: "#d8a629", Pink: "#e88aa6", Green: "#1e7b54", Blue: "#2f6ccf", Brown: "#855334", White: "#fff" };
const imageKeywords = {
  "Sarees": "indian saree model", "Kurtas": "indian kurta fashion", "Shirts": "men fashion shirt", "T-shirts": "fashion tshirt model",
  "Jeans": "denim jeans fashion", "Sneakers": "premium sneakers", "Watches": "luxury watch fashion", "Handbags": "fashion handbag",
  "Makeup": "beauty makeup cosmetics", "Kidswear": "kids fashion india", "Jackets": "fashion jacket model", "Hoodies": "hoodie fashion model"
};
const unsplashIds = [
  "1515886657613-9f3515b0c78f", "1529139574466-a303027c1d8b", "1496747611176-843222e1e57c", "1503342217505-b0a15ec3261c",
  "1483985988355-763728e1935b", "1525507119028-ed4c629a60a3", "1515372039744-b8f02a3ae446", "1520975954732-35dd22299614",
  "1516762689617-e1cffcef479d", "1524504388940-b1c1722653e1", "1542060748-10c28b62716f", "1521572163474-6864f9cf17ab",
  "1487412720507-e7ab37603c6f", "1521334884684-d80222895322", "1517841905240-472988babdf9", "1512316609839-ce289d3eba0a",
  "1506629905607-d405d7d3b0d2", "1539109136881-3be0616acf4b", "1516826957135-700dedea698c", "1536766768598-e09213fdcf22"
];
const heroImages = [
  imgUrl(0, 1300, 1500), imgUrl(1, 1300, 1500), imgUrl(2, 1300, 1500), imgUrl(9, 1300, 1500)
];

const state = {
  route: "home",
  products: [],
  cart: [],
  saved: [],
  wishlist: [],
  orders: [],
  users: [],
  addresses: [],
  coupons: [],
  currentUser: null,
  theme: "light",
  filters: { category: "", brand: "", size: "", color: "", rating: "", discount: "", min: "", max: "", query: "", sort: "popularity", page: 1 },
  selectedCoupon: null,
  adminTab: "dashboard"
};
let heroTimer = null;
const productDataVersion = "luxury-v3";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const money = n => "Rs. " + Math.round(n).toLocaleString("en-IN");
const discounted = p => Math.round(p.price * (1 - p.discount / 100));
function imgUrl(index, width = 900, height = 1200) {
  const id = unsplashIds[index % unsplashIds.length];
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&h=${height}&q=85&crop=faces,center`;
}
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem("bf_" + key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { localStorage.setItem("bf_" + key, JSON.stringify(value)); }
};

document.addEventListener("DOMContentLoaded", init);

function init() {
  seed();
  bindChrome();
  initPreloader();
  initScrollProgress();
  initCursor();
  renderMegaMenu();
  navigate(location.hash.replace("#", "") || "home");
  setInterval(updateCountdown, 1000);
  updateCounts();
  updateThemeIcon();
}

function seed() {
  const savedProducts = store.get("productVersion", "") === productDataVersion ? store.get("products", null) : null;
  state.products = savedProducts || makeProducts();
  state.cart = store.get("cart", []);
  state.saved = store.get("saved", []);
  state.wishlist = store.get("wishlist", []);
  state.orders = store.get("orders", []);
  state.users = store.get("users", []);
  state.addresses = store.get("addresses", []);
  state.coupons = store.get("coupons", [{ code: "BFNEW15", type: "percent", value: 15 }, { code: "LUXE500", type: "flat", value: 500 }, { code: "FREESHIP", type: "ship", value: 0 }]);
  state.currentUser = store.get("currentUser", null);
  state.theme = store.get("theme", "light");
  if (!savedProducts) { store.set("products", state.products); store.set("productVersion", productDataVersion); }
  document.body.classList.toggle("dark", state.theme === "dark");
}

function makeProducts() {
  const names = [
    ["Sarees", "Women", "Banarasi Silk Saree"], ["Sarees", "Ethnic Wear", "Organza Floral Saree"], ["Sarees", "Women", "Kanjivaram Zari Saree"], ["Sarees", "Ethnic Wear", "Chiffon Party Saree"],
    ["Kurtas", "Women", "A-Line Embroidered Kurta"], ["Kurtas", "Men", "Linen Festive Kurta"], ["Kurtas", "Ethnic Wear", "Anarkali Kurta Set"], ["Kurtas", "Kids", "Printed Cotton Kurta"],
    ["Shirts", "Men", "Oxford Slim Shirt"], ["Shirts", "Men", "Resort Collar Shirt"], ["Shirts", "Women", "Satin Wrap Shirt"], ["Shirts", "Men", "Checked Casual Shirt"],
    ["T-shirts", "Men", "Supima Crew T-shirt"], ["T-shirts", "Women", "Ribbed Crop T-shirt"], ["T-shirts", "Kids", "Graphic Play T-shirt"], ["T-shirts", "Sportswear", "Dry Fit Training Tee"],
    ["Jeans", "Men", "Tapered Dark Jeans"], ["Jeans", "Women", "High Rise Straight Jeans"], ["Jeans", "Kids", "Stretch Denim Jeans"], ["Jeans", "Men", "Relaxed Cargo Jeans"],
    ["Sneakers", "Footwear", "Court Classic Sneakers"], ["Sneakers", "Sportswear", "Running Knit Sneakers"], ["Sneakers", "Women", "Platform White Sneakers"], ["Sneakers", "Men", "Retro Suede Sneakers"],
    ["Watches", "Accessories", "Minimal Dial Watch"], ["Watches", "Men", "Chronograph Steel Watch"], ["Watches", "Women", "Rose Gold Bracelet Watch"], ["Watches", "Accessories", "Smart Casual Watch"],
    ["Handbags", "Accessories", "Structured Tote Bag"], ["Handbags", "Women", "Quilted Sling Bag"], ["Handbags", "Accessories", "Vegan Leather Satchel"], ["Handbags", "Women", "Evening Clutch"],
    ["Makeup", "Beauty", "Velvet Matte Lipstick"], ["Makeup", "Beauty", "Glow Base Foundation"], ["Makeup", "Beauty", "Kohl & Mascara Duo"], ["Makeup", "Beauty", "Nude Eyeshadow Palette"],
    ["Kidswear", "Kids", "Party Dress Set"], ["Kidswear", "Kids", "Denim Dungaree Set"], ["Kidswear", "Kids", "Cotton Co-ord Set"], ["Kidswear", "Kids", "Festive Lehenga Set"],
    ["Jackets", "Men", "Bomber Jacket"], ["Jackets", "Women", "Cropped Denim Jacket"], ["Jackets", "Sportswear", "Windcheater Jacket"], ["Jackets", "Men", "Suede Biker Jacket"],
    ["Hoodies", "Men", "Oversized Hoodie"], ["Hoodies", "Women", "Fleece Zip Hoodie"], ["Hoodies", "Kids", "Colorblock Hoodie"], ["Hoodies", "Sportswear", "Training Hoodie"],
    ["Footwear", "Footwear", "Block Heel Sandals"], ["Accessories", "Accessories", "Layered Necklace Set"], ["Ethnic Wear", "Ethnic Wear", "Sherwani Jacket Set"], ["Sportswear", "Sportswear", "Yoga Co-ord Set"]
  ];
  return names.map((item, i) => {
    const brand = BRANDS[i % BRANDS.length];
    const base = 899 + ((i * 383) % 6200);
    const discount = [10, 15, 20, 25, 30, 35, 40, 45, 50][i % 9];
    return {
      id: "BF" + String(i + 1).padStart(3, "0"),
      type: item[0],
      category: item[1],
      name: item[2],
      brand,
      price: base,
      discount,
      rating: +(3.7 + ((i * 7) % 14) / 10).toFixed(1),
      reviews: 80 + ((i * 59) % 2400),
      stock: 8 + ((i * 11) % 70),
      popularity: 5000 - i * 37,
      created: Date.now() - i * 86400000,
      sizes: pickSizes(item[1], item[0]),
      colors: [COLORS[i % COLORS.length], COLORS[(i + 3) % COLORS.length], COLORS[(i + 6) % COLORS.length]],
      description: `Premium ${item[2].toLowerCase()} by ${brand}, crafted for modern Indian wardrobes with comfort, polish, and occasion-ready detail.`,
      material: item[0] === "Makeup" ? "Dermat-tested formula, cruelty-free pigments" : item[0] === "Watches" ? "Stainless steel, mineral glass" : "Breathable cotton blend with premium finishing",
      images: [0, 1, 2, 3].map(n => imgUrl(i * 4 + n, 900, 1200))
    };
  });
}

function pickSizes(category, type) {
  if (type === "Makeup" || type === "Watches" || type === "Handbags" || category === "Accessories") return ["Free"];
  if (type === "Sneakers" || category === "Footwear") return ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"];
  if (category === "Kids") return ["2-3Y", "4-5Y", "6-7Y", "8-9Y"];
  return ["S", "M", "L", "XL", "XXL"];
}

function bindChrome() {
  document.body.addEventListener("click", handleClick);
  $("#globalSearch").addEventListener("input", handleGlobalSearch);
  $("#loginForm").addEventListener("submit", login);
  $("#registerForm").addEventListener("submit", register);
  window.addEventListener("hashchange", () => navigate(location.hash.replace("#", "") || "home"));
  window.addEventListener("scroll", updateHeaderState, { passive: true });
  updateHeaderState();
}

function handleClick(e) {
  const routeBtn = e.target.closest("[data-route]");
  if (routeBtn) navigate(routeBtn.dataset.route);
  if (e.target.closest("[data-open-menu]")) $("#navLinks").classList.toggle("open");
  if (e.target.closest("[data-close-modal]")) closeModals();
  if (e.target.closest("#accountBtn")) accountAction();
  if (e.target.closest("#themeToggle")) toggleTheme();
  if (e.target.matches("[data-auth-tab]")) switchAuthTab(e.target.dataset.authTab);
  if (e.target.matches("[data-toggle-password]")) togglePassword(e.target);
}

function navigate(route) {
  state.route = route;
  location.hash = route;
  $$(".view").forEach(v => v.classList.remove("active"));
  const view = $("#" + route + "View");
  if (!view) return navigate("home");
  view.classList.add("active");
  $("#navLinks").classList.remove("open");
  if (route === "home") renderHome();
  if (route === "shop") renderShop();
  if (route === "wishlist") renderWishlist();
  if (route === "cart") renderCart();
  if (route === "checkout") renderCheckout();
  if (route === "orders") renderOrders();
  if (route === "admin") renderAdmin();
  updateAccount();
  requestAnimationFrame(runPageAnimations);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderHome() {
  const featured = state.products.slice(0, 8);
  $("#homeView").innerHTML = `
    <section class="hero reveal-section">
      <div class="hero-copy">
        <span class="hero-kicker">Premium Indian Marketplace</span>
        <h1><span class="line-mask"><span>BF</span></span><span class="line-mask"><span>FASHIONS</span></span><span class="line-mask"><span class="accent">Atelier</span></span></h1>
        <p>Luxury Indian fashion, street-ready essentials, beauty picks, and accessories curated into one smooth shopping experience.</p>
        <div class="hero-actions">
          <button class="primary-btn" data-route="shop">Shop new drops</button>
          <button class="ghost-btn" onclick="applyCategory('Ethnic Wear')">Explore ethnic wear</button>
        </div>
      </div>
      <div class="hero-media" id="heroSlider">
        ${heroImages.map((src, i) => `<img class="${i === 0 ? "active" : ""}" src="${src}" alt="Fashion banner ${i + 1}">`).join("")}
        <div class="floating-card"><span>Curated drop</span><b>50% off</b><small>Ends tonight</small></div>
      </div>
    </section>
    ${sectionHead("Trending Collections", "Fresh edits across festive, work, weekend, and occasion wardrobes")}
    <div class="tiles">${CATEGORIES.slice(0, 8).map(c => tile(c)).join("")}</div>
    ${sectionHead("Featured Brands", "Boutique labels and premium everyday houses")}
    <div class="brand-row">${BRANDS.slice(0, 6).map(b => `<button class="brand-pill" onclick="applyBrand('${b}')">${b}</button>`).join("")}</div>
    <section class="deal-band">
      <div><h2>Flash Sale: Luxe pieces up to 50% off</h2><p>Timer resets daily in this frontend demo.</p></div>
      <div class="countdown" id="countdown"></div>
    </section>
    ${sectionHead("Deals of the Day", "High-rated products with the strongest markdowns")}
    <div class="deals-grid">${productCards(state.products.filter(p => p.discount >= 35).slice(0, 8))}</div>
    ${sectionHead("New Arrivals", "Latest additions to the BF FASHIONS floor")}
    <div class="product-grid">${productCards(featured)}</div>
    ${sectionHead("Fashion Inspiration", "Looks for office, mehendi, gym, brunch, and evening plans")}
    <div class="tiles">${["Festive Gold", "Quiet Workwear", "Sneaker Stories", "Beauty Desk"].map((x, i) => tile(x, i + 10)).join("")}</div>
    ${sectionHead("BF Social Feed", "Instagram-style outfit moments from our style desk")}
    <div class="feed-grid">${["street style", "bridal edit", "menswear", "accessories", "beauty", "kidswear"].map((k, i) => `<div class="feed-card tile reveal-card"><img src="${imgUrl(i + 8, 700, 800)}" alt="${k}"><strong>#${k.split(" ")[0]}Edit</strong></div>`).join("")}</div>
    ${footer()}
  `;
  startSlider();
  updateCountdown();
}

function sectionHead(title, text) {
  return `<div class="section-head reveal-section"><div><h2>${title}</h2><p>${text}</p></div><button class="ghost-btn" data-route="shop">View all</button></div>`;
}

function tile(name, offset = 0) {
  return `<button class="tile reveal-card" onclick="applyCategory('${CATEGORIES.includes(name) ? name : ""}')"><img src="${imgUrl(offset + name.length, 700, 800)}" alt="${name}"><strong>${name}</strong></button>`;
}

function footer() {
  return `
  <footer class="footer reveal-section">

    <div class="footer-grid">

      <!-- BRAND SECTION -->
      <div>
        <h2>BF FASHIONS</h2>

        <p>
          Premium frontend-only fashion marketplace demo with
          persistent cart, orders, wishlist, auth, and admin tools.
        </p>

        <div class="password-row">
          <input
            class="field"
            id="newsletterEmail"
            type="email"
            placeholder="Email for newsletter"
          >

          <button class="primary-btn" onclick="subscribe()">
            Join
          </button>
        </div>
      </div>

      <!-- SHOP -->
      <div>
        <h3>Shop</h3>

        ${CATEGORIES.slice(0, 5)
          .map(
            c => `
              <a href="#shop" onclick="applyCategory('${c}')">
                ${c}
              </a>
            `
          )
          .join("")}
      </div>

      <!-- HELP -->
      <div>
        <h3>Help</h3>

        <a href="#orders">Track Orders</a>
        <a href="#cart">Returns</a>
        <a href="#checkout">Payments</a>
      </div>

      <!-- COMPANY -->
      <div>
        <h3>Company</h3>

        <a href="#home">About</a>
        <a href="#home">Careers</a>
        <a href="#home">Privacy</a>
      </div>

      <!-- ADDRESS & CONTACT -->
      <div>
        <h3>Address</h3>

        <p class="footer-address">
          <i class="fa-solid fa-location-dot"></i>
          123 Fashion Street, Style City, Hyderabad
        </p>
        <!-- MAP -->
        <a
          class="map-link"
          href="https://maps.google.com/?q=Hyderabad"
          target="_blank"
        >
          <i class="fa-solid fa-map"></i>
          View on Map
        </a>

        <!-- CONTACT DETAILS -->
        <h3>contact</h3>
        <div class="contact-details">

          <p class="footer-contact">
            <i class="fa-solid fa-phone"></i>
            +91 7207045717
          </p>

          <p class="footer-contact">
            <i class="fa-solid fa-envelope"></i>
            bffashions@gmail.com
          </p>

          <p class="footer-contact">
            <i class="fa-solid fa-clock"></i>
            Mon - Sat : 10AM - 9PM
          </p>

        </div>

        

        <!-- SOCIAL ICONS -->
        <div class="social-icons">

          <a
            href="https://instagram.com/bffashions"
            target="_blank"
            class="social-icon insta"
          >
            <i class="fa-brands fa-instagram"></i>
          </a>

          <a
            href="https://twitter.com/bffashions"
            target="_blank"
            class="social-icon twitter"
          >
            <i class="fa-brands fa-x-twitter"></i>
          </a>

          <a
            href="https://facebook.com/bffashions"
            target="_blank"
            class="social-icon facebook"
          >
            <i class="fa-brands fa-facebook-f"></i>
          </a>

          <a
            href="https://youtube.com"
            target="_blank"
            class="social-icon youtube"
          >
            <i class="fa-brands fa-youtube"></i>
          </a>

        </div>

      </div>

    </div>

    <!-- FOOTER BOTTOM -->
    <div class="footer-bottom">
      <p>
        © 2026 BF Fashions. All Rights Reserved.
      </p>
    </div>

  </footer>
  `;
}
function renderMegaMenu() {
  $("#megaMenu").innerHTML = CATEGORIES.map((c, i) => `<div class="mega-col"><h4>${c}</h4>${state.products.filter(p => p.category === c).slice(0, 4).map(p => `<button onclick="openProduct('${p.id}')">${p.name}</button>`).join("")}<button onclick="applyCategory('${c}')">Shop all ${c}</button></div>`).join("");
}

function renderShop() {
  const view = $("#shopView");
  const filtered = getFiltered();
  const perPage = 12;
  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  state.filters.page = Math.min(state.filters.page, pages);
  const pageProducts = filtered.slice((state.filters.page - 1) * perPage, state.filters.page * perPage);
  view.innerHTML = `
    <div class="section-head"><div><h2>Shop BF FASHIONS</h2><p>${filtered.length} products found</p></div></div>
    <div class="shop-layout">
      <aside class="panel filters">${filterMarkup()}</aside>
      <div>
        <div class="shop-top">
          <input class="field" id="shopSearch" value="${state.filters.query}" placeholder="Search products">
          <select id="sortBy">${["popularity", "price low-high", "price high-low", "newest", "ratings"].map(s => `<option ${state.filters.sort === s ? "selected" : ""}>${s}</option>`).join("")}</select>
          <button class="ghost-btn" onclick="clearFilters()">Clear</button>
        </div>
        <div class="product-grid">${pageProducts.length ? productCards(pageProducts) : `<div class="empty panel">No products match these filters.</div>`}</div>
        <div class="pagination">${Array.from({ length: pages }, (_, i) => `<button class="chip ${state.filters.page === i + 1 ? "active" : ""}" onclick="setPage(${i + 1})">${i + 1}</button>`).join("")}</div>
      </div>
    </div>`;
  bindFilters();
}

function filterMarkup() {
  return `
    <h3>Filters</h3>
    ${selectFilter("category", ["", ...CATEGORIES])}
    ${selectFilter("brand", ["", ...BRANDS])}
    ${selectFilter("size", ["", ...SIZES])}
    ${selectFilter("color", ["", ...COLORS])}
    ${selectFilter("rating", ["", "4", "4.5"])}
    ${selectFilter("discount", ["", "20", "30", "40", "50"])}
    <label>Min price<input class="field" data-filter="min" type="number" value="${state.filters.min}"></label>
    <label>Max price<input class="field" data-filter="max" type="number" value="${state.filters.max}"></label>`;
}

function selectFilter(key, values) {
  return `<label>${key}<select data-filter="${key}">${values.map(v => `<option value="${v}" ${state.filters[key] == v ? "selected" : ""}>${v || "All"}</option>`).join("")}</select></label>`;
}

function bindFilters() {
  $$("[data-filter]").forEach(el => el.addEventListener("change", e => { state.filters[e.target.dataset.filter] = e.target.value; state.filters.page = 1; renderShop(); }));
  $("#shopSearch").addEventListener("input", e => { state.filters.query = e.target.value; state.filters.page = 1; renderShop(); });
  $("#sortBy").addEventListener("change", e => { state.filters.sort = e.target.value; renderShop(); });
}

function getFiltered() {
  let items = [...state.products];
  const f = state.filters;
  if (f.query) items = items.filter(p => (p.name + p.brand + p.category + p.type).toLowerCase().includes(f.query.toLowerCase()));
  ["category", "brand"].forEach(k => { if (f[k]) items = items.filter(p => p[k] === f[k]); });
  if (f.size) items = items.filter(p => p.sizes.includes(f.size));
  if (f.color) items = items.filter(p => p.colors.includes(f.color));
  if (f.rating) items = items.filter(p => p.rating >= Number(f.rating));
  if (f.discount) items = items.filter(p => p.discount >= Number(f.discount));
  if (f.min) items = items.filter(p => discounted(p) >= Number(f.min));
  if (f.max) items = items.filter(p => discounted(p) <= Number(f.max));
  const sorters = {
    "price low-high": (a, b) => discounted(a) - discounted(b),
    "price high-low": (a, b) => discounted(b) - discounted(a),
    newest: (a, b) => b.created - a.created,
    ratings: (a, b) => b.rating - a.rating,
    popularity: (a, b) => b.popularity - a.popularity
  };
  return items.sort(sorters[f.sort]);
}

function productCards(items) {
  return items.map(p => `
    <article class="product-card">
      <div class="product-img">
        <img src="${p.images[0]}" alt="${p.name}">
        <img class="hover" src="${p.images[1]}" alt="${p.name} alternate">
        <button class="wish-toggle" onclick="toggleWish('${p.id}')">${state.wishlist.includes(p.id) ? "♥" : "♡"}</button>
        <span class="discount-tag">${p.discount}% OFF</span>
      </div>
      <div class="product-info">
        <span class="brand">${p.brand}</span>
        <h3>${p.name}</h3>
        <span class="rating">★ ${p.rating} (${p.reviews})</span>
        <div class="price-row"><b>${money(discounted(p))}</b><del>${money(p.price)}</del></div>
        <div class="card-actions"><button class="primary-btn" onclick="addToCart('${p.id}')">Add</button><button class="ghost-btn" onclick="openProduct('${p.id}')">Quick view</button></div>
      </div>
    </article>`).join("");
}

function openProduct(id) {
  const p = product(id);
  const similar = state.products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
  $("#quickContent").innerHTML = `
    <div class="product-detail">
      <div>
        <div class="gallery-main"><img id="mainImage" src="${p.images[0]}" alt="${p.name}"></div>
        <div class="thumbs">${p.images.map((img, i) => `<button class="${i === 0 ? "active" : ""}" onclick="setMainImage(this,'${img}')"><img src="${img}" alt="${p.name} ${i + 1}"></button>`).join("")}</div>
      </div>
      <div>
        <span class="brand">${p.brand}</span><h2>${p.name}</h2><p class="rating"><i class="ri-star-fill"></i> ${p.rating} | ${p.reviews} reviews</p>
        <div class="price-row"><b>${money(discounted(p))}</b><del>${money(p.price)}</del><span>${p.discount}% OFF</span></div>
        <p>${p.description}</p><p><b>Material:</b> ${p.material}</p><p><b>Delivery:</b> Arrives in 3-5 days to most Indian pincodes.</p>
        <p><b>Offers:</b> BFNEW15, LUXE500, FREESHIP</p>
        <div class="size-row"><b>Size</b>${p.sizes.map((s, i) => `<button class="chip ${i === 0 ? "active" : ""}" onclick="selectChip(this)">${s}</button>`).join("")}</div>
        <div class="color-row"><b>Color</b>${p.colors.map((c, i) => `<button title="${c}" class="swatch ${i === 0 ? "active" : ""}" style="background:${colorMap[c]}" onclick="selectChip(this)"></button>`).join("")}</div>
        <div class="qty-row"><b>Qty</b><button class="chip" onclick="changeModalQty(-1)">-</button><span id="modalQty">1</span><button class="chip" onclick="changeModalQty(1)">+</button></div>
        <div class="hero-actions"><button class="primary-btn" onclick="addToCart('${p.id}', getModalQty())">Add to cart</button><button class="ghost-btn" onclick="buyNow('${p.id}')">Buy now</button></div>
      </div>
    </div>
    <div class="section-head"><div><h2>Similar Products</h2></div></div><div class="product-grid">${productCards(similar)}</div>`;
  openModal("quickModal");
}

function setMainImage(btn, img) { $("#mainImage").src = img; $$(".thumbs button").forEach(b => b.classList.remove("active")); btn.classList.add("active"); }
function selectChip(btn) { [...btn.parentElement.children].forEach(c => c.classList?.remove("active")); btn.classList.add("active"); }
function changeModalQty(delta) { $("#modalQty").textContent = Math.max(1, Number($("#modalQty").textContent) + delta); }
function getModalQty() { return Number($("#modalQty")?.textContent || 1); }
function product(id) { return state.products.find(p => p.id === id); }

function addToCart(id, qty = 1, size = null) {
  const p = product(id);
  const chosenSize = size || p.sizes[0];
  const line = state.cart.find(x => x.id === id && x.size === chosenSize);
  if (line) line.qty += qty; else state.cart.push({ id, qty, size: chosenSize, saved: false });
  persist("cart");
  toast("Added to cart");
  updateCounts();
}
function buyNow(id) { addToCart(id, getModalQty()); closeModals(); navigate("checkout"); }
function toggleWish(id) {
  state.wishlist = state.wishlist.includes(id) ? state.wishlist.filter(x => x !== id) : [...state.wishlist, id];
  persist("wishlist"); updateCounts(); toast(state.wishlist.includes(id) ? "Added to wishlist" : "Removed from wishlist");
  if (state.route === "shop") renderShop(); if (state.route === "wishlist") renderWishlist(); if (state.route === "home") renderHome();
}

function renderWishlist() {
  const items = state.wishlist.map(product).filter(Boolean);
  $("#wishlistView").innerHTML = `<div class="section-head"><div><h2>Your Wishlist</h2><p>${items.length} saved styles</p></div></div>${items.length ? `<div class="product-grid">${productCards(items)}</div>` : empty("Your wishlist is waiting for its first favorite.", "Shop styles")}`;
}

function renderCart() {
  const cartItems = state.cart.map(x => ({ ...x, product: product(x.id) })).filter(x => x.product);
  $("#cartView").innerHTML = `<div class="section-head"><div><h2>Shopping Bag</h2><p>${cartItems.length} active items</p></div></div>${cartItems.length ? `<div class="two-col"><div>${cartItems.map(cartLine).join("")}<h3>Saved for later</h3>${state.saved.map(id => savedLine(product(id))).join("") || "<p class='hint'>No saved items.</p>"}</div><aside class="panel">${summaryMarkup()}<button class="primary-btn" style="width:100%" data-route="checkout">Checkout</button></aside></div>` : empty("Your cart is empty.", "Start shopping")}`;
}

function cartLine(line) {
  const p = line.product;
  return `<div class="cart-line"><img src="${p.images[0]}" alt="${p.name}"><div><b>${p.name}</b><p>${p.brand} · ${money(discounted(p))}</p><div class="cart-tools"><select onchange="changeSize('${p.id}', '${line.size}', this.value)">${p.sizes.map(s => `<option ${line.size === s ? "selected" : ""}>${s}</option>`).join("")}</select><button class="chip" onclick="changeQty('${p.id}','${line.size}',-1)">-</button><b>${line.qty}</b><button class="chip" onclick="changeQty('${p.id}','${line.size}',1)">+</button></div></div><div><button class="ghost-btn" onclick="saveForLater('${p.id}','${line.size}')">Save</button><button class="danger-btn" onclick="removeCart('${p.id}','${line.size}')">Remove</button></div></div>`;
}
function savedLine(p) { return p ? `<div class="cart-line"><img src="${p.images[0]}" alt="${p.name}"><div><b>${p.name}</b><p>${p.brand}</p></div><button class="primary-btn" onclick="moveSavedToCart('${p.id}')">Move to cart</button></div>` : ""; }
function summaryMarkup() {
  const s = totals();
  return `<h3>Price Details</h3><div class="password-row"><input class="field" id="couponInput" placeholder="Coupon code"><button class="ghost-btn" onclick="applyCoupon()">Apply</button></div>
  <div class="summary-row"><span>Subtotal</span><b>${money(s.subtotal)}</b></div><div class="summary-row"><span>Discount</span><b>-${money(s.discount)}</b></div><div class="summary-row"><span>Delivery</span><b>${s.delivery ? money(s.delivery) : "Free"}</b></div><div class="summary-row total"><span>Total</span><b>${money(s.total)}</b></div>`;
}
function totals() {
  const subtotal = state.cart.reduce((sum, l) => sum + discounted(product(l.id)) * l.qty, 0);
  let discount = 0, delivery = subtotal > 1499 || !subtotal ? 0 : 99;
  const c = state.selectedCoupon;
  if (c) { if (c.type === "percent") discount = Math.round(subtotal * c.value / 100); if (c.type === "flat") discount = c.value; if (c.type === "ship") delivery = 0; }
  return { subtotal, discount: Math.min(discount, subtotal), delivery, total: Math.max(0, subtotal - discount + delivery) };
}
function changeQty(id, size, d) { const l = state.cart.find(x => x.id === id && x.size === size); l.qty += d; if (l.qty < 1) removeCart(id, size); else { persist("cart"); renderCart(); updateCounts(); } }
function changeSize(id, oldSize, newSize) { const l = state.cart.find(x => x.id === id && x.size === oldSize); l.size = newSize; persist("cart"); renderCart(); }
function removeCart(id, size) { state.cart = state.cart.filter(x => !(x.id === id && x.size === size)); persist("cart"); renderCart(); updateCounts(); }
function saveForLater(id, size) { removeCart(id, size); if (!state.saved.includes(id)) state.saved.push(id); persist("saved"); renderCart(); }
function moveSavedToCart(id) { state.saved = state.saved.filter(x => x !== id); addToCart(id); persist("saved"); renderCart(); }
function applyCoupon() { const code = $("#couponInput").value.trim().toUpperCase(); const c = state.coupons.find(x => x.code === code); if (!c) return toast("Invalid coupon"); state.selectedCoupon = c; toast("Coupon applied"); state.route === "checkout" ? renderCheckout() : renderCart(); }

function renderCheckout() {
  if (!state.cart.length) return $("#checkoutView").innerHTML = empty("Add products before checkout.", "Go shopping");
  $("#checkoutView").innerHTML = `<div class="section-head"><div><h2>Checkout</h2><p>Address, payment, and order confirmation</p></div></div><div class="checkout-grid"><div class="panel">
    <h3>Saved Addresses</h3>${state.addresses.map((a, i) => `<label class="address-card"><input name="savedAddress" type="radio" value="${i}"> ${a.name}, ${a.city}, ${a.pin}</label>`).join("") || "<p>No saved addresses yet.</p>"}
    <h3>Delivery Address</h3><form id="addressForm" class="form-grid">${["name", "phone", "line", "city", "stateName", "pin"].map(k => `<input class="field ${k === "line" ? "full" : ""}" name="${k}" required placeholder="${k === "stateName" ? "state" : k}">`).join("")}<textarea class="field full" name="note" placeholder="Delivery notes"></textarea></form>
    <h3>Payment</h3><div class="payment-list">${["COD", "UPI", "Debit/Credit Card"].map((p, i) => `<label class="address-card"><input name="payment" type="radio" value="${p}" ${i === 0 ? "checked" : ""}> ${p}</label>`).join("")}</div>
    <button class="primary-btn" onclick="placeOrder()">Place order</button></div><aside class="panel">${summaryMarkup()}</aside></div>`;
}
function placeOrder() {
  const form = $("#addressForm");
  if (!form.reportValidity()) return;
  const address = Object.fromEntries(new FormData(form));
  state.addresses.push(address);
  const order = { id: "ORD" + Date.now(), date: new Date().toLocaleString(), items: state.cart, total: totals().total, address, payment: $("[name='payment']:checked").value, status: "Placed", action: "" };
  state.orders.unshift(order);
  state.cart = [];
  persist("orders"); persist("cart"); persist("addresses"); updateCounts();
  $("#checkoutView").innerHTML = `<div class="panel empty"><div class="success-check"><i class="ri-check-line"></i></div><h2>Order placed successfully</h2><p>Your BF FASHIONS order ${order.id} is confirmed.</p><button class="primary-btn" data-route="orders">View orders</button></div>`;
}

function renderOrders() {
  $("#ordersView").innerHTML = `<div class="section-head"><div><h2>My Orders</h2><p>${state.orders.length} orders</p></div></div>${state.orders.length ? state.orders.map(orderCard).join("") : empty("No orders placed yet.", "Shop now")}`;
}
function orderCard(o) {
  const steps = ["Placed", "Packed", "Shipped", "Delivered"];
  const current = steps.indexOf(o.status);
  return `<div class="order-card"><b>${o.id}</b><p>${o.date} - ${money(o.total)} - ${o.payment}</p><div class="track">${steps.map((s, i) => `<span class="${i <= current ? "done" : ""}" title="${s}"></span>`).join("")}</div><p>Status: <b>${o.status}</b> ${o.action ? "- " + o.action : ""}</p>${o.items.map(i => `<small>${product(i.id)?.name || "Product"} x ${i.qty}</small>`).join("<br>")}<div class="hero-actions"><button class="ghost-btn" onclick="orderAction('${o.id}','Cancel requested')">Cancel</button><button class="ghost-btn" onclick="orderAction('${o.id}','Return/exchange requested')">Return/Exchange</button></div></div>`;
}
function orderAction(id, action) { const o = state.orders.find(x => x.id === id); o.action = action; if (action.includes("Cancel")) o.status = "Cancelled"; persist("orders"); toast(action); renderOrders(); }

function renderAdmin() {
  if (!state.currentUser?.admin) return $("#adminView").innerHTML = `<div class="panel empty"><h2>Admin Login Required</h2><p>Use admin@bffashions.com and admin123.</p><button class="primary-btn" onclick="openModal('authModal')">Login as admin</button></div>`;
  $("#adminView").innerHTML = `<div class="section-head"><div><h2>Admin Panel</h2><p>Frontend-only operations center</p></div></div><div class="admin-tabs">${["dashboard", "products", "orders", "banners", "offers", "coupons"].map(t => `<button class="chip ${state.adminTab === t ? "active" : ""}" onclick="adminTab('${t}')">${t}</button>`).join("")}</div><div id="adminContent">${adminContent()}</div>`;
}
function adminContent() {
  const revenue = state.orders.reduce((s, o) => s + o.total, 0);
  if (state.adminTab === "dashboard") return `<div class="stats-grid">${stat("Revenue", money(revenue))}${stat("Orders", state.orders.length)}${stat("Users", state.users.length)}${stat("Products", state.products.length)}</div>`;
  if (state.adminTab === "products") return `<div class="admin-grid"><div class="panel"><h3>Add Product</h3>${productForm()}</div><div class="panel"><h3>Manage Products</h3>${state.products.slice(0, 18).map(p => `<p><b>${p.name}</b> ${money(discounted(p))} <button onclick="editProduct('${p.id}')">Edit</button> <button onclick="deleteProduct('${p.id}')">Delete</button></p>`).join("")}</div></div>`;
  if (state.adminTab === "orders") return `<div class="panel"><h3>Customer Orders</h3>${state.orders.map(o => `<p><b>${o.id}</b> ${o.status} <select onchange="updateOrder('${o.id}',this.value)">${["Placed","Packed","Shipped","Delivered","Cancelled"].map(s => `<option ${o.status === s ? "selected" : ""}>${s}</option>`)}</select></p>`).join("") || "No orders yet."}</div>`;
  if (state.adminTab === "coupons") return `<div class="panel"><h3>Coupons</h3><div class="password-row"><input class="field" id="newCoupon" placeholder="Code"><button class="primary-btn" onclick="addCoupon()">Add 10%</button></div>${state.coupons.map(c => `<p>${c.code} - ${c.type} ${c.value} <button onclick="deleteCoupon('${c.code}')">Delete</button></p>`).join("")}</div>`;
  return `<div class="panel"><h3>Manage ${state.adminTab}</h3><p>Update homepage ${state.adminTab} instantly in localStorage.</p><textarea class="field" id="adminText" rows="5" placeholder="Write active ${state.adminTab} notes"></textarea><button class="primary-btn" onclick="saveAdminText('${state.adminTab}')">Save</button></div>`;
}
function stat(label, value) { return `<div class="panel stat"><span>${label}</span><b>${value}</b></div>`; }
function productForm() {
  return `<form id="adminProductForm" class="form-grid" onsubmit="addProduct(event)"><input class="field" name="name" required placeholder="Name"><input class="field" name="brand" required placeholder="Brand"><select name="category">${CATEGORIES.map(c => `<option>${c}</option>`)}</select><input class="field" name="price" type="number" required placeholder="Price"><input class="field" name="discount" type="number" required placeholder="Discount"><input class="field" name="stock" type="number" required placeholder="Stock"><textarea class="field full" name="description" required placeholder="Description"></textarea><button class="primary-btn full">Add product</button></form>`;
}
function adminTab(t) { state.adminTab = t; renderAdmin(); }
function addProduct(e) { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); state.products.unshift({ id: "BF" + Date.now(), type: "Custom", category: d.category, name: d.name, brand: d.brand, price: +d.price, discount: +d.discount, rating: 4.2, reviews: 0, stock: +d.stock, popularity: 9999, created: Date.now(), sizes: ["S","M","L","XL"], colors: ["Black","Ivory"], description: d.description, material: "Admin-added premium material", images: makeProducts()[0].images }); persist("products"); toast("Product added"); renderAdmin(); }
function editProduct(id) { const p = product(id); const name = prompt("Edit product name", p.name); if (name) { p.name = name; persist("products"); renderAdmin(); } }
function deleteProduct(id) { state.products = state.products.filter(p => p.id !== id); persist("products"); renderAdmin(); }
function updateOrder(id, status) { state.orders.find(o => o.id === id).status = status; persist("orders"); renderAdmin(); }
function addCoupon() { const code = $("#newCoupon").value.trim().toUpperCase(); if (!code) return; state.coupons.push({ code, type: "percent", value: 10 }); persist("coupons"); renderAdmin(); }
function deleteCoupon(code) { state.coupons = state.coupons.filter(c => c.code !== code); persist("coupons"); renderAdmin(); }
function saveAdminText(k) { store.set("admin_" + k, $("#adminText").value); toast("Saved"); }

function login(e) {
  e.preventDefault();
  const email = $("#loginEmail").value.trim().toLowerCase(), pass = $("#loginPassword").value;
  if (email === "admin@bffashions.com" && pass === "admin123") state.currentUser = { name: "Admin", email, admin: true };
  else {
    const user = state.users.find(u => u.email === email && u.password === pass);
    if (!user) return toast("Invalid email or password");
    state.currentUser = { name: user.name, email: user.email, admin: false };
  }
  persist("currentUser"); closeModals(); updateAccount(); toast("Logged in"); if (state.route === "admin") renderAdmin();
}
function register(e) {
  e.preventDefault();
  const user = { name: $("#registerName").value.trim(), email: $("#registerEmail").value.trim().toLowerCase(), password: $("#registerPassword").value };
  if (state.users.some(u => u.email === user.email)) return toast("Email already registered");
  state.users.push(user); state.currentUser = { name: user.name, email: user.email, admin: false };
  persist("users"); persist("currentUser"); closeModals(); updateAccount(); toast("Account created");
}
function accountAction() { if (state.currentUser) { state.currentUser = null; persist("currentUser"); updateAccount(); toast("Logged out"); if (state.route === "admin") renderAdmin(); } else openModal("authModal"); }
function updateAccount() {
  const btn = $("#accountBtn");
  if (!btn) return;
  btn.innerHTML = state.currentUser ? `<i class="ri-logout-circle-r-line"></i>` : `<i class="ri-user-3-line"></i>`;
  btn.setAttribute("aria-label", state.currentUser ? "Logout" : "Login");
}
function switchAuthTab(tab) { $$("[data-auth-tab]").forEach(b => b.classList.toggle("active", b.dataset.authTab === tab)); $("#loginForm").classList.toggle("hidden", tab !== "login"); $("#registerForm").classList.toggle("hidden", tab !== "register"); }
function togglePassword(btn) { const input = btn.previousElementSibling; input.type = input.type === "password" ? "text" : "password"; btn.textContent = input.type === "password" ? "Show" : "Hide"; }

function handleGlobalSearch(e) {
  const q = e.target.value.trim().toLowerCase(), box = $("#suggestions");
  if (!q) { box.style.display = "none"; return; }
  const matches = state.products.filter(p => (p.name + p.brand + p.category).toLowerCase().includes(q)).slice(0, 6);
  box.innerHTML = matches.map(p => `<button onclick="openProduct('${p.id}');document.getElementById('suggestions').style.display='none'"><img src="${p.images[0]}" alt="${p.name}"><span><b>${p.name}</b><br><small>${p.brand}</small></span></button>`).join("") || `<button>No matches. Press Enter to search shop.</button>`;
  box.style.display = "block";
  e.target.onkeydown = ev => { if (ev.key === "Enter") { state.filters.query = q; box.style.display = "none"; navigate("shop"); } };
}
function applyCategory(c) { state.filters.category = c; state.filters.page = 1; navigate("shop"); }
function applyBrand(b) { state.filters.brand = b; state.filters.page = 1; navigate("shop"); }
function clearFilters() { state.filters = { category: "", brand: "", size: "", color: "", rating: "", discount: "", min: "", max: "", query: "", sort: "popularity", page: 1 }; renderShop(); }
function setPage(p) { state.filters.page = p; renderShop(); }
function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  document.body.classList.toggle("dark", state.theme === "dark");
  persist("theme");
  updateThemeIcon();
}
function subscribe() { const v = $("#newsletterEmail")?.value; toast(v ? "Newsletter joined" : "Enter an email"); }
function openModal(id) { $("#" + id).classList.add("open"); $("#" + id).setAttribute("aria-hidden", "false"); }
function closeModals() { $$(".modal").forEach(m => { m.classList.remove("open"); m.setAttribute("aria-hidden", "true"); }); }
function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; $("#toastHost").appendChild(t); setTimeout(() => t.remove(), 2600); }
function updateCounts() { $("#cartCount").textContent = state.cart.reduce((s, i) => s + i.qty, 0); $("#wishCount").textContent = state.wishlist.length; }
function updateThemeIcon() {
  const btn = $("#themeToggle");
  if (!btn) return;
  btn.innerHTML = state.theme === "dark" ? `<i class="ri-sun-line"></i>` : `<i class="ri-moon-line"></i>`;
  btn.setAttribute("aria-label", state.theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
}
function persist(key) { store.set(key, state[key]); }
function empty(text, cta) { return `<div class="panel empty"><h2>${text}</h2><button class="primary-btn" data-route="shop">${cta}</button></div>`; }
function startSlider() { let i = 0; setInterval(() => { const imgs = $$("#heroSlider img"); if (!imgs.length) return; imgs.forEach(x => x.classList.remove("active")); i = (i + 1) % imgs.length; imgs[i].classList.add("active"); }, 4200); }
function updateCountdown() { const box = $("#countdown"); if (!box) return; const now = new Date(); const end = new Date(); end.setHours(23, 59, 59, 999); let s = Math.floor((end - now) / 1000); const h = Math.floor(s / 3600); s %= 3600; const m = Math.floor(s / 60); s %= 60; box.innerHTML = [h, m, s].map(v => `<b>${String(v).padStart(2, "0")}</b>`).join(""); }

function initPreloader() {
  const preloader = $("#preloader");
  const bar = $("#loadBar");
  const percent = $("#loadPercent");
  if (!preloader || sessionStorage.getItem("bf_preloaded")) {
    preloader?.remove();
    return;
  }
  const loader = { value: 0 };
  const finish = () => {
    sessionStorage.setItem("bf_preloaded", "1");
    if (window.gsap) {
      gsap.to(preloader, { opacity: 0, yPercent: -8, duration: .8, ease: "power3.inOut", onComplete: () => preloader.remove() });
      gsap.from(".site-header, .view.active", { opacity: 0, y: 24, duration: .8, delay: .15, ease: "power3.out" });
    } else {
      preloader.classList.add("hide");
      setTimeout(() => preloader.remove(), 700);
    }
  };
  if (window.gsap) {
    gsap.to(loader, {
      value: 100,
      duration: 1.9,
      ease: "power2.inOut",
      onUpdate: () => {
        const v = Math.round(loader.value);
        percent.textContent = v + "%";
        bar.style.width = v + "%";
      },
      onComplete: finish
    });
    gsap.from(".preloader-logo span", { scale: .72, opacity: 0, duration: .7, ease: "back.out(1.8)" });
    gsap.from(".preloader-logo strong, .preloader-logo small", { y: 24, opacity: 0, stagger: .12, duration: .7, ease: "power3.out" });
  } else {
    const timer = setInterval(() => {
      loader.value += 4;
      percent.textContent = Math.min(100, loader.value) + "%";
      bar.style.width = Math.min(100, loader.value) + "%";
      if (loader.value >= 100) { clearInterval(timer); finish(); }
    }, 55);
  }
}

function updateHeaderState() {
  const header = $(".site-header");
  const scrolled = window.scrollY > 24 || state.route !== "home";
  header.classList.toggle("transparent", !scrolled);
  header.classList.toggle("scrolled", scrolled);
}

function initScrollProgress() {
  window.addEventListener("scroll", () => {
    const height = document.documentElement.scrollHeight - innerHeight;
    $("#scrollProgress").style.width = height > 0 ? (scrollY / height) * 100 + "%" : "0";
  }, { passive: true });
}

function initCursor() {
  const dot = $("#cursorDot");
  const ring = $("#cursorRing");
  if (!dot || !ring || matchMedia("(pointer: coarse)").matches) return;
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
  window.addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; dot.style.left = x + "px"; dot.style.top = y + "px"; });
  document.body.addEventListener("mouseover", e => ring.classList.toggle("is-hover", Boolean(e.target.closest("a, button, input, select, textarea, .product-card"))));
  const loop = () => {
    rx += (x - rx) * .18;
    ry += (y - ry) * .18;
    ring.style.left = rx + "px";
    ring.style.top = ry + "px";
    requestAnimationFrame(loop);
  };
  loop();
}

function runPageAnimations() {
  updateHeaderState();
  const cards = $$(".view.active .reveal-card, .view.active .product-card, .view.active .tile, .view.active .panel, .view.active .order-card");
  const sections = $$(".view.active .reveal-section, .view.active .section-head, .view.active .footer");
  if (window.gsap) {
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    gsap.fromTo(".view.active .hero-kicker, .view.active .hero-copy .line-mask span, .view.active .hero-copy p, .view.active .hero-actions",
      { y: 42, opacity: 0 },
      { y: 0, opacity: 1, duration: .9, stagger: .09, ease: "power3.out" });
    gsap.fromTo(".view.active .hero-media", { y: 32, opacity: 0, rotate: 1.5 }, { y: 0, opacity: 1, rotate: 0, duration: 1, ease: "power3.out" });
    if (window.ScrollTrigger) gsap.to(".view.active .hero-media", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".view.active .hero", start: "top top", end: "bottom top", scrub: true } });
    sections.forEach(el => gsap.fromTo(el, { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: .75, ease: "power3.out", ...(window.ScrollTrigger ? { scrollTrigger: { trigger: el, start: "top 86%" } } : {}) }));
    cards.forEach((el, i) => gsap.fromTo(el, { y: 42, opacity: 0, scale: .96 }, { y: 0, opacity: 1, scale: 1, duration: .65, delay: Math.min(i % 8, 7) * .035, ease: "power3.out", ...(window.ScrollTrigger ? { scrollTrigger: { trigger: el, start: "top 90%" } } : {}) }));
  } else {
    [...sections, ...cards].forEach(el => el.classList.add("is-visible"));
  }
}

function productCards(items) {
  return items.map(p => `
    <article class="product-card reveal-card">
      <div class="product-img">
        <img src="${p.images[0]}" alt="${p.name}">
        <img class="hover" src="${p.images[1]}" alt="${p.name} alternate">
        <button class="wish-toggle" aria-label="Wishlist ${p.name}" onclick="toggleWish('${p.id}')"><i class="${state.wishlist.includes(p.id) ? "ri-heart-fill" : "ri-heart-line"}"></i></button>
        <span class="discount-tag">${p.discount}% OFF</span>
      </div>
      <div class="product-info">
        <span class="brand">${p.brand}</span>
        <h3>${p.name}</h3>
        <span class="rating"><i class="ri-star-fill"></i> ${p.rating} (${p.reviews})</span>
        <div class="price-row"><b>${money(discounted(p))}</b><del>${money(p.price)}</del></div>
        <div class="card-actions"><button class="primary-btn" onclick="addToCart('${p.id}')">Add to bag</button><button class="icon-btn quick-view-btn" aria-label="Quick view ${p.name}" onclick="openProduct('${p.id}')"><i class="ri-eye-line"></i></button></div>
      </div>
    </article>`).join("");
}

function startSlider() {
  clearInterval(heroTimer);
  let i = 0;
  heroTimer = setInterval(() => {
    const imgs = $$("#heroSlider img");
    if (!imgs.length) return;
    imgs.forEach(x => x.classList.remove("active"));
    i = (i + 1) % imgs.length;
    imgs[i].classList.add("active");
  }, 4200);
}
