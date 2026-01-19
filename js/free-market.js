// Free Market Page

function getUserProducts() {
  // Placeholder for getUserProducts implementation
  return []
}

function getCategories() {
  // Placeholder for getCategories implementation
  return []
}

function loadProducts() {
  const products = getUserProducts().filter((p) => p.is_active)
  displayProducts(products)
  loadCategoryFilter()
}

function loadCategoryFilter() {
  const categories = getCategories()
  const select = document.getElementById("categoryFilter")
  categories.forEach((cat) => {
    const option = document.createElement("option")
    option.value = cat.id
    option.textContent = cat.name_ar
    select.appendChild(option)
  })
}

function applyFilters() {
  let products = getUserProducts().filter((p) => p.is_active)

  const category = document.getElementById("categoryFilter").value
  if (category) {
    products = products.filter((p) => p.category_id == category)
  }

  const minPrice = Number.parseFloat(document.getElementById("minPriceFilter").value) || 0
  const maxPrice = Number.parseFloat(document.getElementById("maxPriceFilter").value) || Number.POSITIVE_INFINITY
  products = products.filter((p) => p.price >= minPrice && p.price <= maxPrice)

  const sort = document.getElementById("sortFilter").value
  switch (sort) {
    case "price-low":
      products.sort((a, b) => a.price - b.price)
      break
    case "price-high":
      products.sort((a, b) => b.price - a.price)
      break
    case "popular":
      products.sort((a, b) => (b.views || 0) - (a.views || 0))
      break
    default:
      products.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  }

  displayProducts(products)
}

function displayProducts(products) {
  const grid = document.getElementById("productsGrid")

  if (products.length === 0) {
    grid.innerHTML =
      '<p style="text-align: center; padding: 60px; grid-column: 1/-1;">لا توجد منتجات في السوق الحر حالياً</p>'
    return
  }

  grid.innerHTML = products
    .map(
      (product) => `
        <div class="product-card" onclick="viewProduct('market', ${product.id})">
            <img src="${product.image_url || "/placeholder.svg?height=250&width=250"}" alt="${product.name}" class="product-image">
            <div class="product-info">
                ${product.company_logo ? `<img src="${product.company_logo}" alt="${product.company_name}" style="height: 40px; margin-bottom: 10px;">` : ""}
                <h3>${product.name}</h3>
                ${product.company_name ? `<p style="color: var(--green); font-size: 14px; font-weight: 600;">${product.company_name}</p>` : ""}
                <p style="color: var(--dark-gray); font-size: 14px; margin: 10px 0;">${product.description ? product.description.substring(0, 80) + "..." : ""}</p>
                <div class="product-price">${product.price} دينار</div>
                <div class="product-views">👁️ ${product.views || 0} مشاهدة</div>
            </div>
        </div>
    `,
    )
    .join("")
}

document.addEventListener("DOMContentLoaded", loadProducts)
