/* =====================================================
   SHOPEASE - script.js (one-page website)
   The page is chosen from the address (#home, #cart ...
   and shown by the route() function at the bottom.
   ===================================================== */

/* ---------- 1. HELPERS ---------- */
const $ = s => document.querySelector(s);
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (e) { return fallback; } };
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const money = n => "Rs. " + Number(n).toLocaleString("en-PK");
const stars = r => "★".repeat(r) + "☆".repeat(5 - r);
const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const getCart = () => load("shopease-cart", []);
const getWishlist = () => load("shopease-wishlist", []);
const getUsers = () => load("shopease-users", []);
const currentUser = () => load("shopease-current-user", null);
let params = new URLSearchParams("");   // e.g. #products?category=Shoes
let currentPage = "home";

// Moves to another page of the website, e.g. go("#cart")
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }

/* ---------- 2. DATA (change images, names, prices here) ---------- */
const categories = [
    { name: "Electronics",     image: "images/electronics.jpg",   text: "Phones, headphones and gadgets" },
    { name: "Clothing",        image: "images/clothing.jpg",      text: "Stylish outfits for every occasion" },
    { name: "Shoes",           image: "images/category-shoes.jpg", text: "Comfortable and fashionable footwear" },
    { name: "Accessories",     image: "images/accessories.jpg",   text: "Complete your style" },
    { name: "Home Appliances", image: "images/appliances.jpg",    text: "Useful products for your home" }
];

// tags decide the home page section: featured, new, bestseller, offer
const products = [
    { id: "headphones", name: "Wireless Headphones", category: "Electronics", brand: "Sony", price: 3500, rating: 5, image: "images/headphones.jpg", tags: ["featured"],
      description: "Enjoy high-quality sound with these wireless headphones. They are comfortable, stylish, and suitable for everyday use." },
    { id: "watch", name: "Smart Watch", category: "Electronics", brand: "Samsung", price: 5000, rating: 4, image: "images/watch.jpg", tags: ["featured"],
      description: "A stylish smart watch that helps you track daily activities, monitor fitness, and stay connected." },
      { id: "watch", name: "Smart Watch", category: "Electronics", brand: "Lp", price: 5000, rating: 4, image: "images/watchs.jpg", tags: ["featured"],
      description: "A stylish smart watch that helps you track daily activities, monitor fitness, and stay connected." },
    { id: "shoes", name: "Running Shoes", category: "Shoes", brand: "Nike", price: 4200, rating: 5, image: "images/shoes.jpg", tags: ["featured", "bestseller"],
      description: "Comfortable and lightweight running shoes designed for walking, running, and everyday activities." },
    { id: "phone", name: "Mobile Phone", category: "Electronics", brand: "Apple", price: 18000, rating: 5, image: "images/phone.jpg", tags: ["new"],
      description: "A modern mobile phone with a stylish design and useful features for everyday use." },
    { id: "speaker", name: "Bluetooth Speaker", category: "Electronics", brand: "Sony", price: 2800, old: 3500, rating: 3, image: "images/speaker.jpg", tags: ["new", "offer"],
      description: "Enjoy your favourite music with this portable Bluetooth speaker. It is compact and easy to carry." },
    { id: "backpack", name: "Travel Backpack", category: "Accessories", brand: "Adidas", price: 3200, rating: 4, image: "images/Travel Backpack.jpg", tags: ["new"],
      description: "A strong and spacious backpack for school, work and travel." },
    { id: "tshirt", name: "Casual T-Shirt", category: "Clothing", brand: "Adidas", price: 1500, old: 1900, rating: 4, image: "images/tshirt.jpg", tags: ["bestseller", "offer"],
      description: "A comfortable casual T-shirt made for everyday wear. Its simple design makes it easy to style." },
    { id: "wallet", name: "Leather Wallet", category: "Accessories", brand: "Fossil", price: 1200, rating: 4, image: "images/leather wallet.jpg", tags: ["bestseller"],
      description: "A slim leather wallet with space for cards and cash." },
      {
  id: "earrings",
  name: "Golden Pearl Earrings",
  category: "Accessories",
  brand: "Elegant",
  price: 850,
  rating: 5,
  image: "images/Earing.jpg",
  tags: ["bestseller"],
  color: "Gold and White",
  material: "Stainless Steel and Pearl",
  size: "2.5 cm",
  stock: 30,
  description: "Beautiful golden pearl earrings with an elegant design, perfect for parties and everyday wear."
},
{
  id: "necklace",
  name: "Elegant Gold Necklace",
  category: "Accessories",
  brand: "Elegant",
  price: 1500,
  rating: 5,
  image: "images/neckles.jpg",
  tags: ["bestseller"],
  color: "Gold",
  material: "Stainless Steel",
  size: "45 cm",
  stock: 20,
  description: "A beautiful gold necklace with a delicate design, perfect for everyday wear and special occasions."
},
    { id: "airfryer", name: "Air Fryer", category: "Home Appliances", brand: "Philips", price: 12000, rating: 5, image: "images/AirFry.jpg", tags: ["bestseller"],
      description: "Cook crispy and healthy food with very little oil." },
    { id: "microwave", name: "Microwave Oven", category: "Home Appliances", brand: "LG", price: 24000, old: 28000, rating: 4, image: "images/microwave.jpg", tags: ["offer"],
      description: "A 20 litre microwave oven with auto-cook menu and easy controls." }
];
const findProduct = id => products.find(p => p.id === id);//data type and value same                                                                                                                                                        
const byName = name => products.find(p => p.name === name);

/* ---------- 3. NAVBAR, DRAWER AND MESSAGES ---------- */
function setupLayout() {
    // Shows the user's name (or Login / Signup) in the navbar
    const user = currentUser();
    $("#auth-link").textContent = user ? "Hi, " + user.name.split(" ")[0] : "Login / Signup";
    $("#auth-link").href = user ? "#profile" : "#login";
    if (load("shopease-dark", false)) document.body.classList.add("dark");
}

// Opens or closes the navigation drawer
function toggleDrawer() {
    $("#drawer").classList.toggle("open");
    $("#drawer-overlay").classList.toggle("open");
}
document.addEventListener("keydown", e => {
    if (e.key === "Escape") { $("#drawer")?.classList.remove("open"); $("#drawer-overlay")?.classList.remove("open"); }
});

// Navbar search: opens the products page with the search text
function navSearch(event) {
    event.preventDefault();
    const q = $("#nav-search").value.trim();
    go("#products" + (q ? "?search=" + encodeURIComponent(q) : ""));
    return false;
}

// Small message at the bottom of the screen
function toast(message) {
    const t = $("#toast");
    t.textContent = message;
    t.classList.add("show");
    clearTimeout(t.timer);
    t.timer = setTimeout(() => t.classList.remove("show"), 2200);
}

function showMessage(id, message, ok) {
    const el = document.getElementById(id);
    if (el) { el.textContent = message; el.style.color = ok ? "#15803d" : "#dc2626"; }
}

/* ---------- 4. SLIDESHOW ---------- */
const slides = document.querySelectorAll(".slide");
let slideIndex = 0, slideTimer;

function showSlide(index) {
    if (slides.length === 0) return;
    slideIndex = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("active", i === slideIndex));
    document.querySelectorAll(".dot").forEach((d, i) => d.classList.toggle("active", i === slideIndex));
    clearInterval(slideTimer);
    slideTimer = setInterval(() => showSlide(slideIndex + 1), 4000);   // automatic change
}
const changeSlide = direction => showSlide(slideIndex + direction);
const currentSlide = index => showSlide(index);

/* ---------- 5. PRODUCT CARD (used on every product list) ---------- */
function productCard(p) {
    const liked = getWishlist().some(i => i.name === p.name);
    return `
    <div class="product-card">
        <button class="heart ${liked ? "on" : ""}" onclick="toggleWishlist('${p.id}')" aria-label="Wishlist">♥</button>
        <div class="img-wrap"><img src="${p.image}" alt="${p.name}"></div>
        <h3>${p.name}</h3>
        <p class="price">${money(p.price)} ${p.old ? `<s>${money(p.old)}</s>` : ""}</p>
        <p class="rating">${stars(p.rating)}</p>
        <div class="card-buttons">
            <button class="btn" onclick="addToCart('${p.id}')">Add to Cart</button>
            <a class="btn btn-light" href="#product-details?product=${p.id}">View Details</a>
        </div>
    </div>`;
}

/* ---------- 6. HOME + CATEGORIES PAGES ---------- */
function renderHome() {
    const cards = categories.map(c => `
        <a class="category-card" href="#products?category=${encodeURIComponent(c.name)}">
            <img src="${c.image}" alt="${c.name}">
            <div class="overlay"><h3>${c.name}</h3><p>${c.text}</p></div>
        </a>`).join("");
    document.querySelectorAll(".category-grid").forEach(g => g.innerHTML = cards);

    document.querySelectorAll("[data-tag]").forEach(box => {
        box.innerHTML = products.filter(p => p.tags.includes(box.dataset.tag)).map(productCard).join("");
    });
}

/* ---------- 7. PRODUCTS PAGE: SEARCH + FILTERS ---------- */
function setupFilters() {
    $("#category-filters").innerHTML = categories.map(c => `
        <label><input type="checkbox" class="category-filter" value="${c.name}"> ${c.name}</label>`).join("");

    const brands = [...new Set(products.map(p => p.brand))].sort();
    $("#brand-filter").innerHTML = `<option value="all">All Brands</option>` +
        brands.map(b => `<option value="${b}">${b}</option>`).join("");

    // Filters run instantly when the customer types or changes an option
    $(".filter-sidebar").addEventListener("input", filterProducts);
    $("#search-input").addEventListener("input", filterProducts);
}

// Applies a category or search coming from the address, e.g. #products?category=Shoes
function applyRouteFilters() {
    if (currentPage !== "products") { $("#nav-search").value = ""; return; }
    const category = params.get("category"), search = params.get("search");
    if (category || search) {
        document.querySelectorAll(".category-filter").forEach(c => c.checked = c.value === category);
        $("#search-input").value = search || "";
        $("#nav-search").value = search || "";
    }
}

function filterProducts() {
    const list = $("#product-list");
    if (!list) return;

    const text = $("#search-input").value.toLowerCase().trim();
    const selected = [...document.querySelectorAll(".category-filter:checked")].map(c => c.value);
    const maxPrice = $("#price-filter").value, brand = $("#brand-filter").value, rating = $("#rating-filter").value;

    const result = products.filter(p =>
        p.name.toLowerCase().includes(text) &&
        (selected.length === 0 || selected.includes(p.category)) &&
        (maxPrice === "all" || p.price <= Number(maxPrice)) &&
        (brand === "all" || p.brand === brand) &&
        (rating === "all" || p.rating >= Number(rating)));

    list.innerHTML = result.map(productCard).join("");
    $("#result-count").textContent = "Showing " + result.length + " product(s)";
    $("#no-products").hidden = result.length > 0;
}

function resetFilters() {
    $("#search-input").value = "";
    document.querySelectorAll(".category-filter").forEach(c => c.checked = false);
    ["price-filter", "brand-filter", "rating-filter"].forEach(id => $("#" + id).value = "all");
    filterProducts();
}

/* ---------- 8. PRODUCT DETAILS PAGE ---------- */
const currentProduct = () => findProduct(params.get("product")) || products[0];

function displayProductDetails() {
    if (!$("#detail-image")) return;
    $("#detail-name").textContent = currentProduct().name;
    $("#detail-image").src = currentProduct().image;
    $("#detail-image").alt = currentProduct().name;
    $("#detail-category").textContent = currentProduct().category;
    $("#detail-brand").textContent = currentProduct().brand;
    $("#detail-rating").textContent = stars(currentProduct().rating);
    $("#detail-price").textContent = money(currentProduct().price);
    $("#detail-description").textContent = currentProduct().description;
    const liked = getWishlist().some(i => i.name === currentProduct().name);
    $("#wishlist-btn").textContent = liked ? "♥ Remove from Wishlist" : "♡ Add to Wishlist";
}

// Quantity buttons (1 to 10)
function changeQuantity(amount) {
    const input = $("#product-quantity");
    input.value = Math.min(10, Math.max(1, (Number(input.value) || 1) + amount));
}
const addSelectedProductToCart = () => addToCart(currentProduct().id, Number($("#product-quantity").value) || 1);
const addCurrentProductToWishlist = () => toggleWishlist(currentProduct().id);

/* ---------- 9. CART ---------- */
function updateCartCount() {
    const count = $("#cart-count");
    if (count) count.textContent = getCart().reduce((t, i) => t + Number(i.quantity || 0), 0);
}

function addToCart(id, quantity = 1) {
    const p = findProduct(id), cart = getCart();
    const item = cart.find(i => i.name === p.name);
    if (item) item.quantity += quantity;
    else cart.push({ id: p.id, name: p.name, price: p.price, quantity: quantity });
    save("shopease-cart", cart);
    updateCartCount();
    displayCartItems();
    toast(quantity + " × " + p.name + " added to cart 🛒");
}

function displayCartItems() {
    const box = $("#cart-items");
    if (!box) return;
    const cart = getCart();

    box.innerHTML = cart.length === 0
        ? `<div class="empty-box"><h3>Your Cart is Empty!</h3><p>You have not added any products yet.</p><a class="btn" href="#products">Start Shopping</a></div>`
        : cart.map((item, i) => `
        <div class="cart-item">
            <img src="${byName(item.name)?.image || ""}" alt="${item.name}">
            <div class="cart-info"><h3>${item.name}</h3><p>${money(item.price)}</p></div>
            <div class="qty-box">
                <button onclick="changeCartQuantity(${i}, -1)">−</button>
                <span>${item.quantity}</span>
                <button onclick="changeCartQuantity(${i}, 1)">+</button>
            </div>
            <strong>${money(item.price * item.quantity)}</strong>
            <button class="remove-btn" onclick="removeCartItem(${i})">Remove</button>
        </div>`).join("");

    // Total bill is recalculated every time the cart changes
    const items = cart.reduce((t, i) => t + Number(i.quantity), 0);
    const total = cart.reduce((t, i) => t + i.price * i.quantity, 0);
    $("#total-items").textContent = items;
    $("#cart-subtotal").textContent = money(total);
    $("#cart-total").textContent = money(total);
    updateCartCount();
}

function changeCartQuantity(index, amount) {
    const cart = getCart();
    if (!cart[index]) return;
    cart[index].quantity += amount;
    if (cart[index].quantity <= 0) cart.splice(index, 1);
    save("shopease-cart", cart);
    displayCartItems();
}

function removeCartItem(index) {
    const cart = getCart();
    cart.splice(index, 1);
    save("shopease-cart", cart);
    displayCartItems();
}

// Checkout saves the order so it appears in My Orders
function checkout() {
    const cart = getCart(), user = currentUser();
    if (cart.length === 0) return toast("Your cart is empty. Please add products first.");
    if (!user) { alert("Please login to place your order."); go("#login"); return; }

    const orders = load("shopease-orders", []);
    orders.push({
        orderId: Date.now().toString().slice(-6),
        orderDate: new Date().toLocaleDateString("en-PK"),
        status: "Processing",
        customerEmail: user.email,
        items: cart,
        total: cart.reduce((t, i) => t + i.price * i.quantity, 0)
    });
    save("shopease-orders", orders);
    save("shopease-cart", []);
    displayCartItems();
    toast("Order placed successfully! See it in My Orders.");
}

/* ---------- 10. WISHLIST (add / remove) ---------- */
function toggleWishlist(id) {
    const p = findProduct(id);
    let list = getWishlist();
    if (list.some(i => i.name === p.name)) {
        list = list.filter(i => i.name !== p.name);
        toast("Removed from wishlist");
    } else {
        list.push({ id: p.id, name: p.name, price: p.price });
        toast("Added to wishlist ❤️");
    }
    save("shopease-wishlist", list);
    renderPage();
}

function displayWishlist() {
    const box = $("#wishlist-items");
    if (!box) return;
    const items = getWishlist().map(i => byName(i.name)).filter(Boolean);
    box.innerHTML = items.length === 0
        ? `<div class="empty-box"><h3>Your Wishlist is Empty ❤️</h3><p>You have not saved any products yet.</p><a class="btn" href="#products">Explore Products</a></div>`
        : items.map(productCard).join("");
}

/* ---------- 11. LOGIN, SIGNUP, LOGOUT ---------- */
function togglePassword(inputId, button) {
    const input = document.getElementById(inputId);
    input.type = input.type === "password" ? "text" : "password";
    button.textContent = input.type === "password" ? "Show" : "Hide";
}
const forgotPassword = () => alert("Please contact ShopEase support to reset your password.");

$("#signup-form")?.addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#signup-name").value.trim();
    const email = $("#signup-email").value.trim().toLowerCase();
    const password = $("#signup-password").value;
    const confirm = $("#confirm-password").value;

    if (name.length < 3) return showMessage("signup-message", "Name must be at least 3 characters.", false);
    if (!emailOk(email)) return showMessage("signup-message", "Please enter a valid email address.", false);
    if (password.length < 6) return showMessage("signup-message", "Password must be at least 6 characters.", false);
    if (password !== confirm) return showMessage("signup-message", "Passwords do not match.", false);

    const users = getUsers();
    if (users.some(u => u.email === email)) return showMessage("signup-message", "This email is already registered.", false);

    users.push({ name, email, password });
    save("shopease-users", users);
    showMessage("signup-message", "Account created successfully! Redirecting to login...", true);
    e.target.reset();
    setTimeout(() => go("#login"), 1200);
});

$("#login-form")?.addEventListener("submit", e => {
    e.preventDefault();
    const email = $("#login-email").value.trim().toLowerCase();
    const password = $("#login-password").value;

    if (!emailOk(email)) return showMessage("login-message", "Please enter a valid email address.", false);
    if (password.length < 6) return showMessage("login-message", "Password must be at least 6 characters.", false);

    const user = getUsers().find(u => u.email === email && u.password === password);
    if (!user) return showMessage("login-message", "Invalid email or password. Please sign up first.", false);

    save("shopease-current-user", { name: user.name, email: user.email });
    showMessage("login-message", "Login successful! Welcome to ShopEase.", true);
    setTimeout(() => go("#home"), 1000);
});

function logoutUser() {
    if (!currentUser()) return toast("You are not logged in.");
    if (confirm("Are you sure you want to logout?")) {
        localStorage.removeItem("shopease-current-user");
        go("#login");
    }
}

/* ---------- 12. PROFILE, ORDERS, SETTINGS, CONTACT ---------- */
function displayProfile() {
    if (currentPage !== "profile") return;
    const user = currentUser();
    if (!user) { go("#login"); return; }
    $("#profile-name").textContent = user.name;
    $("#profile-email").textContent = user.email;
    $("#profile-detail-name").textContent = user.name;
    $("#profile-detail-email").textContent = user.email;
    $("#profile-initial").textContent = user.name.charAt(0).toUpperCase();
}

function displayMyOrders() {
    const box = $("#orders-container");
    if (!box) return;
    const user = currentUser();
    if (!user) {
        box.innerHTML = `<div class="empty-box"><h3>Please Login First</h3><p>Login to view your orders.</p><a class="btn" href="#login">Login</a></div>`;
        return;
    }
    const orders = load("shopease-orders", []).filter(o => o.customerEmail === user.email);
    box.innerHTML = orders.length === 0
        ? `<div class="empty-box"><h3>No Orders Yet</h3><p>You have not placed any orders yet.</p><a class="btn" href="#products">Start Shopping</a></div>`
        : orders.map(o => `
        <div class="order-card">
            <div class="order-top"><div><h3>Order #${o.orderId}</h3><p>${o.orderDate}</p></div><span class="status">${o.status}</span></div>
            ${o.items.map(i => `<div class="order-line"><span>${i.name}</span><span>${i.quantity} × ${money(i.price)}</span></div>`).join("")}
            <div class="order-line total"><strong>Total Amount</strong><strong>${money(o.total)}</strong></div>
        </div>`).join("");
}

function setupSettings() {
    if (!$("#dark-toggle")) return;
    $("#dark-toggle").checked = document.body.classList.contains("dark");
    if (currentUser()) $("#settings-name").value = currentUser().name;
}
function toggleDark() {
    save("shopease-dark", document.body.classList.toggle("dark"));
}
function saveSettings() {
    const user = currentUser(), name = $("#settings-name").value.trim();
    if (!user) return showMessage("settings-message", "Please login first.", false);
    if (name.length < 3) return showMessage("settings-message", "Name must be at least 3 characters.", false);
    save("shopease-users", getUsers().map(u => u.email === user.email ? { ...u, name } : u));
    save("shopease-current-user", { ...user, name });
    showMessage("settings-message", "Settings saved successfully!", true);
}

$("#contact-form")?.addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#contact-name").value.trim(), email = $("#contact-email").value.trim();
    const subject = $("#contact-subject").value.trim(), message = $("#contact-message").value.trim();

    if (!name || !email || !subject || !message) return showMessage("contact-status", "Please fill in all fields.", false);
    if (!emailOk(email)) return showMessage("contact-status", "Please enter a valid email address.", false);
    if (message.length < 10) return showMessage("contact-status", "Message must be at least 10 characters.", false);

    showMessage("contact-status", "Thank you! Your message has been sent successfully.", true);
    e.target.reset();
});

/* ---------- 13. PAGE ROUTER: shows the page named in the address ---------- */
function renderPage() {
    renderHome();
    filterProducts();
    displayProductDetails();
    displayCartItems();
    displayWishlist();
}

function route() {
    const [page, query] = (location.hash.slice(1) || "home").split("?");
    params = new URLSearchParams(query || "");
    currentPage = document.getElementById("page-" + page) ? page : "home";

    // Show only the selected page
    document.querySelectorAll(".page").forEach(p => p.classList.toggle("active", p.id === "page-" + currentPage));
    document.querySelectorAll(".nav-links a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + currentPage));
    $("#drawer").classList.remove("open");
    $("#drawer-overlay").classList.remove("open");
    document.title = "ShopEase | " + currentPage.replace("-", " ");

    setupLayout();
    applyRouteFilters();
    renderPage();
    displayProfile();
    displayMyOrders();
    setupSettings();
    window.scrollTo(0, 0);
}
document.addEventListener("click", function (e) {
    const img = e.target.closest(".product-img");
    if (!img) return;

    img.classList.add("rotate");

    setTimeout(function () {
        img.classList.remove("rotate");
    }, 800);
});

window.addEventListener("hashchange", route);

setupFilters();
showSlide(0);
route();