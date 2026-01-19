// Main JavaScript File - Enhanced Product Display

const currentLanguage = "ar";

function performMainSearch() {
  const query = document.getElementById("mainSearch").value.toLowerCase();
  const resultsSection = document.getElementById("mainSearchResults");
  const resultsGrid = document.getElementById("searchResultsGrid");

  if (!query) {
    resultsSection.style.display = "none";
    return;
  }

  const ourProducts = getOurProducts();
  const userProducts = getUserProducts();

  const results = [...ourProducts, ...userProducts].filter(
    (p) => p.name.toLowerCase().includes(query) || (p.description && p.description.toLowerCase().includes(query)),
  );

  if (results.length > 0) {
    resultsSection.style.display = "block";
    resultsGrid.innerHTML = results
      .map(
        (product) => `
      <div class="product-card" onclick="viewProduct(${product.id})">
        <img src="${product.image_url || "/placeholder.svg?height=250&width=250"}" alt="${product.name}" class="product-image">
        <div class="product-info">
          <h3>${product.name}</h3>
          <div class="product-price">${product.price} دينار</div>
          <div class="product-views"><i class="fas fa-eye"></i> ${product.views || 0} مشاهدة</div>
        </div>
      </div>
    `,
      )
      .join("");
  } else {
    resultsSection.style.display = "block";
    resultsGrid.innerHTML = '<p style="text-align: center; padding: 40px;">لا توجد نتائج</p>';
  }
}

function handleHeroSearch(event) {
  if (event && event.key === "Enter") {
    performHeroSearch();
  }
}

function performHeroSearch() {
  const query = document.getElementById("heroSearch").value.trim();
  if (query) {
    window.location.href = `search.html?q=${encodeURIComponent(query)}`;
  }
}

function loadMainCategoryFilters() {
  const container = document.getElementById("mainCategoryFilters");
  if (!container) return;

  const categories = getCategories().slice(0, 10);
  container.innerHTML = categories
    .map(
      (cat) => `
    <button class="category-filter-btn" onclick="filterByCategory(${cat.id})">
      ${cat.icon_url ? `<img src="${cat.icon_url}" alt="${cat.name_ar}">` : cat.icon}
      ${cat.name_ar}
    </button>
  `,
    )
    .join("");
}

function filterByCategory(categoryId) {
  const category = getCategories().find((c) => c.id === categoryId);
  if (category) {
    window.location.href = `category.html?id=${categoryId}`;
  }
}

// View Product - redirects to product details page
function viewProduct(productId) {
  window.location.href = `product.html?id=${productId}`;
}

// Load Categories
function loadCategories() {
  const categories = getCategories();
  const grid = document.getElementById("categoriesGrid");

  if (grid) {
    grid.innerHTML = categories
      .slice(0, 12)
      .map((cat) => {
        const iconHtml = cat.icon_url
          ? `<img src="${cat.icon_url}" alt="${cat.name_ar}" style="width: 100%; height: 100%; object-fit: contain;">`
          : `<i class="${cat.icon_class}"></i>`;

        return `
              <a href="category.html?id=${cat.id}" class="category-card-modern">
                  <div class="icon">${iconHtml}</div>
                  <h3>${getCurrentLanguage() === "ar" ? cat.name_ar : cat.name_en}</h3>
              </a>
          `;
      })
      .join("");
  }
}

// Load Featured Products - Shows ALL active featured products from ourProducts
function loadFeaturedProducts() {
  // Get products from ourProducts (admin products) that are featured AND active
  const products = getOurProducts()
    .filter((p) => p.is_featured && p.is_active)
    .slice(0, 8);
  
  const grid = document.getElementById("featuredProducts");

  if (grid) {
    if (products.length === 0) {
      grid.innerHTML = '<p style="text-align: center; grid-column: 1/-1; padding: 40px; color: var(--text-light);">لا توجد منتجات مميزة حالياً</p>';
      return;
    }

    grid.innerHTML = products
      .map((product) => {
        return `
              <div class="product-card-modern" onclick="viewProduct(${product.id})">
                  <div class="product-image-container">
                      ${product.is_featured ? '<div class="product-featured-badge"><i class="fas fa-star"></i> مميز</div>' : ""}
                      <img src="${product.image_url || '/placeholder.svg?height=280&width=280'}" alt="${product.name}" class="product-image" onerror="this.src='/placeholder.svg?height=280&width=280'">
                  </div>
                  <div class="product-info">
                      <h3>${product.name}</h3>
                      <div class="product-price">${product.price} <span style="font-size: 16px;">د.أ</span></div>
                      <div class="product-actions">
                          <button class="btn-add-cart" onclick="event.stopPropagation(); addToCart(${product.id}, false)">
                              <i class="fas fa-shopping-cart"></i>
                              <span data-lang-ar="أضف للسلة" data-lang-en="Add to Cart">أضف للسلة</span>
                          </button>
                      </div>
                  </div>
              </div>
          `;
      })
      .join("");
  }
}

// Load ALL Products Section (for our-products page)
function loadAllProducts() {
  // Get ALL active products from ourProducts (admin products)
  const products = getOurProducts().filter((p) => p.is_active);
  const grid = document.getElementById("allProductsGrid");
  
  if (grid) {
    if (products.length === 0) {
      grid.innerHTML = '<p style="text-align: center; grid-column: 1/-1; padding: 60px; color: var(--text-light);">لا توجد منتجات حالياً</p>';
      return;
    }

    grid.innerHTML = products
      .map((product) => {
        return `
          <div class="product-card-modern" onclick="viewProduct(${product.id})">
              <div class="product-image-container">
                  ${product.is_featured ? '<div class="product-featured-badge"><i class="fas fa-star"></i> مميز</div>' : ""}
                  <img src="${product.image_url || '/placeholder.svg?height=280&width=280'}" alt="${product.name}" class="product-image" onerror="this.src='/placeholder.svg?height=280&width=280'">
              </div>
              <div class="product-info">
                  <h3>${product.name}</h3>
                  <div class="product-price">${product.price} <span style="font-size: 16px;">د.أ</span></div>
                  <div class="product-views"><i class="fas fa-eye"></i> ${product.views || 0}</div>
                  <div class="product-actions">
                      <button class="btn-add-cart" onclick="event.stopPropagation(); addToCart(${product.id}, false)">
                          <i class="fas fa-shopping-cart"></i>
                          <span>أضف للسلة</span>
                      </button>
                  </div>
              </div>
          </div>
        `;
      })
      .join("");
  }
}

function loadUserProducts() {
  const products = getUserProducts()
    .filter((p) => p.is_active)
    .slice(0, 8);
  const grid = document.getElementById("userProducts");

  if (grid) {
    if (products.length === 0) {
      grid.innerHTML =
        '<p style="text-align: center; grid-column: 1/-1; padding: 40px; color: var(--text-light);">لا توجد منتجات من المستخدمين حالياً</p>';
      return;
    }

    grid.innerHTML = products
      .map(
        (product) => `
      <div class="product-card" onclick="viewProduct(${product.id})">
        <img src="${product.image_url || "/placeholder.svg?height=280&width=280"}" alt="${product.name}" class="product-image" onerror="this.src='/placeholder.svg?height=280&width=280'">
        <div class="product-info">
          <h3>${product.name}</h3>
          <div class="product-price">${product.price} <span style="font-size: 16px;">دينار</span></div>
          <div class="product-views"><i class="fas fa-eye"></i> ${product.views || 0} مشاهدة</div>
        </div>
      </div>
    `,
      )
      .join("");
  }
}

// Load Featured Products in Hero Section
function loadHeroFeaturedProducts() {
  const products = getOurProducts()
    .filter((p) => p.is_featured && p.is_active)
    .slice(0, 4);
  const grid = document.getElementById("heroFeaturedProducts");

  if (grid) {
    if (products.length === 0) {
      grid.innerHTML =
        '<p style="text-align: center; grid-column: 1/-1; padding: 40px; color: var(--text-light);">لا توجد منتجات مميزة حالياً</p>';
      return;
    }

    grid.innerHTML = products
      .map(
        (product) => `
      <div class="product-card" onclick="viewProduct(${product.id})">
        ${product.is_featured ? '<div class="product-featured-badge"><i class="fas fa-star"></i> مميز</div>' : ""}
        <img src="${product.image_url || "/placeholder.svg?height=280&width=280"}" alt="${product.name}" class="product-image" onerror="this.src='/placeholder.svg?height=280&width=280'">
        <div class="product-info">
          <h3>${product.name}</h3>
          <div class="product-price">${product.price} <span style="font-size: 16px;">دينار</span></div>
          <div class="product-views"><i class="fas fa-eye"></i> ${product.views || 0} مشاهدة</div>
        </div>
      </div>
    `,
      )
      .join("");
  }
}

// Mock Database Functions
function getCategories() {
  const saved = localStorage.getItem("categories");
  if (saved) return JSON.parse(saved);

  const defaultCategories = [
    { id: 1, name_en: "Electronics", name_ar: "الإلكترونيات", icon_class: "fas fa-mobile-alt", icon_url: "" },
    { id: 2, name_en: "Smart Devices", name_ar: "الأجهزة الذكية", icon_class: "fas fa-watch", icon_url: "" },
    { id: 3, name_en: "Computers", name_ar: "الحواسيب", icon_class: "fas fa-laptop", icon_url: "" },
    { id: 4, name_en: "Phones", name_ar: "الهواتف", icon_class: "fas fa-phone", icon_url: "" },
    { id: 5, name_en: "Fashion", name_ar: "الأزياء", icon_class: "fas fa-tshirt", icon_url: "" },
    { id: 6, name_en: "Home", name_ar: "المنزل", icon_class: "fas fa-home", icon_url: "" },
    { id: 7, name_en: "Sports", name_ar: "الرياضة", icon_class: "fas fa-football-ball", icon_url: "" },
    { id: 8, name_en: "Books", name_ar: "الكتب", icon_class: "fas fa-book", icon_url: "" },
    { id: 9, name_en: "Toys", name_ar: "الألعاب", icon_class: "fas fa-gamepad", icon_url: "" },
    { id: 10, name_en: "Beauty", name_ar: "التجميل", icon_class: "fas fa-spa", icon_url: "" },
    { id: 11, name_en: "Furniture", name_ar: "الأثاث", icon_class: "fas fa-couch", icon_url: "" },
    { id: 12, name_en: "Auto", name_ar: "السيارات", icon_class: "fas fa-car", icon_url: "" },
    { id: 13, name_en: "Perfumes", name_ar: "العطور", icon_class: "fas fa-spray-can", icon_url: "" },
  ];

  localStorage.setItem("categories", JSON.stringify(defaultCategories));
  return defaultCategories;
}

function getOurProducts() {
  const saved = localStorage.getItem("ourProducts");
  if (saved) return JSON.parse(saved);

  // Default products if none exist
  const defaultProducts = [
    {
      id: 1,
      name: "iPhone 15 Pro",
      description: "أحدث هاتف من أبل بمواصفات عالية",
      price: 899,
      category_id: 4,
      image_url: "/placeholder.svg?height=280&width=280",
      views: 150,
      is_active: true,
      is_featured: true,
    },
    {
      id: 2,
      name: "Samsung Galaxy S24",
      description: "هاتف سامسونج الرائد الجديد",
      price: 799,
      category_id: 4,
      image_url: "/placeholder.svg?height=280&width=280",
      views: 120,
      is_active: true,
      is_featured: true,
    },
    {
      id: 3,
      name: "MacBook Pro M3",
      description: "لابتوب قوي للمحترفين",
      price: 1999,
      category_id: 3,
      image_url: "/placeholder.svg?height=280&width=280",
      views: 95,
      is_active: true,
      is_featured: true,
    },
  ];

  localStorage.setItem("ourProducts", JSON.stringify(defaultProducts));
  return defaultProducts;
}

function getUserProducts() {
  return JSON.parse(localStorage.getItem("userProducts") || "[]");
}

function getPartners() {
  let partners = JSON.parse(localStorage.getItem("partners") || "[]");
  // Remove "abdeen" partner if exists
  const filteredPartners = partners.filter(p => p.name !== "abdeen" && p.username !== "abdeen");
  if (filteredPartners.length !== partners.length) {
    localStorage.setItem("partners", JSON.stringify(filteredPartners));
    partners = filteredPartners;
  }
  return partners;
}

function savePartners(partners) {
  localStorage.setItem("partners", JSON.stringify(partners));
}

function getProductImages(productId) {
  return JSON.parse(localStorage.getItem(`product_images_${productId}`) || "[]");
}

function getCurrentLanguage() {
  return currentLanguage;
}

function addToCart(productId, isUserProduct) {
  // Get cart from localStorage
  let cart = JSON.parse(localStorage.getItem('cart') || '[]');
  
  // Check if product already in cart
  const existingIndex = cart.findIndex(item => item.id === productId && item.isUserProduct === isUserProduct);
  
  if (existingIndex >= 0) {
    cart[existingIndex].quantity++;
  } else {
    cart.push({
      id: productId,
      isUserProduct: isUserProduct,
      quantity: 1
    });
  }
  
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
  alert('تمت إضافة المنتج للسلة!');
}

function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  const badges = document.querySelectorAll('#cartBadge, #cartCount');
  badges.forEach(badge => {
    if (badge) badge.textContent = totalItems;
  });
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  loadCategories();
  loadFeaturedProducts();
  loadUserProducts();
  loadHeroFeaturedProducts();
  loadAllProducts();
  updateCartBadge();

  // Close search on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const searchOverlay = document.getElementById("searchOverlay");
      if (searchOverlay && searchOverlay.classList.contains("active")) {
        function toggleSearch() {
          searchOverlay.classList.toggle("active");
        }
        toggleSearch();
      }
    }
  });

  // Handle hero search input
  const heroSearch = document.getElementById("heroSearch");
  if (heroSearch) {
    heroSearch.addEventListener("keydown", handleHeroSearch);
  }
});
