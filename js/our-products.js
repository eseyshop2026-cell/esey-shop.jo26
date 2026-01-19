// Our Products Page

// Declare getOurProducts and getCategories functions
function getOurProducts() {
  return []
}

function getCategories() {
  // Placeholder implementation
  return [
    { id: 1, name_ar: "فئة 1" },
    { id: 2, name_ar: "فئة 2" },
  ]
}

function loadProducts() {
  const products = getOurProducts().filter((p) => p.is_active)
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
  let products = getOurProducts().filter((p) => p.is_active)

  // Category filter
  const category = document.getElementById("categoryFilter").value
  if (category) {
    products = products.filter((p) => p.category_id == category)
  }

  // Price filters
  const minPrice = Number.parseFloat(document.getElementById("minPriceFilter").value) || 0
  const maxPrice = Number.parseFloat(document.getElementById("maxPriceFilter").value) || Number.POSITIVE_INFINITY
  products = products.filter((p) => p.price >= minPrice && p.price <= maxPrice)

  // Sort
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
    default: // newest
      products.sort((a, b) => b.id - a.id)
  }

  displayProducts(products)
}

function displayProducts(products) {
  const grid = document.getElementById("productsGrid")

  if (products.length === 0) {
    grid.innerHTML = '<p style="text-align: center; padding: 60px; grid-column: 1/-1;">لا توجد منتجات</p>'
    return
  }

  grid.innerHTML = products
    .map(
      (product) => `
        <div class="product-card" onclick="viewProduct('our', ${product.id})">
            <img src="${product.image_url || "/placeholder.svg?height=250&width=250"}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <h3>${product.name}</h3>
                <p style="color: var(--dark-gray); font-size: 14px; margin-bottom: 10px;">${product.description || ""}</p>
                <div class="product-price">${product.price} دينار</div>
                <div class="product-views">👁️ ${product.views || 0} مشاهدة</div>
            </div>
        </div>
    `,
    )
    .join("")
}

document.addEventListener("DOMContentLoaded", loadProducts)

// Function to view product details
function viewProduct(type, productId) {
  // Placeholder implementation
  console.log(`Viewing ${type} product with ID ${productId}`)
}
