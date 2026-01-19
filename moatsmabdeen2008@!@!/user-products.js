// User Products Admin JavaScript

let allUserProducts = []

// Load User Products Table
function loadUserProductsTable() {
  allUserProducts = getUserProducts()
  const users = getUsers()

  // Check if filtering by user
  const urlParams = new URLSearchParams(window.location.search)
  const userId = urlParams.get("user")

  if (userId) {
    allUserProducts = allUserProducts.filter((p) => p.user_id === Number.parseInt(userId))
  }

  // Update stats
  document.getElementById("totalUserProducts").textContent = allUserProducts.length
  document.getElementById("activeUserProducts").textContent = allUserProducts.filter(
    (p) => p.is_active && p.status !== "rejected",
  ).length
  document.getElementById("pendingUserProducts").textContent = allUserProducts.filter(
    (p) => p.status === "pending",
  ).length

  renderProductsTable(allUserProducts, users)
}

function renderProductsTable(products, users) {
  const tbody = document.getElementById("userProductsTable")

  if (products.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">لا توجد منتجات</td></tr>'
    return
  }

  tbody.innerHTML = products
    .map((product, index) => {
      const user = users.find((u) => u.id === product.user_id)
      const statusClass = product.status === "pending" ? "pending" : product.is_active ? "active" : "inactive"
      const statusText =
        product.status === "pending"
          ? "بانتظار الموافقة"
          : product.status === "rejected"
            ? "مرفوض"
            : product.is_active
              ? "نشط"
              : "غير نشط"

      return `
        <tr>
            <td>${index + 1}</td>
            <td>
                <img src="${product.image_url || "/placeholder.svg?height=50&width=50"}" 
                     style="width: 50px; height: 50px; object-fit: cover; border-radius: 8px;">
            </td>
            <td><strong>${product.name}</strong></td>
            <td>${user ? user.name : "غير معروف"}</td>
            <td><strong>${product.price}</strong> د.أ</td>
            <td><i class="fas fa-eye"></i> ${product.views || 0}</td>
            <td>
                <span class="status-badge ${statusClass}">
                    ${statusText}
                </span>
            </td>
            <td>
                ${
                  product.status === "pending"
                    ? `
                    <button class="btn-icon approve" onclick="approveProduct(${product.id})" title="موافقة">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="btn-icon reject" onclick="rejectProduct(${product.id})" title="رفض">
                        <i class="fas fa-ban"></i>
                    </button>
                `
                    : `
                    <button class="btn-icon toggle" onclick="toggleProductStatus(${product.id})" title="تغيير الحالة">
                        <i class="fas fa-toggle-${product.is_active ? "on" : "off"}"></i>
                    </button>
                `
                }
                <button class="btn-icon delete" onclick="deleteProduct(${product.id})" title="حذف">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `
    })
    .join("")
}

// Filter Products
function filterProducts() {
  const filter = document.getElementById("statusFilter").value
  const users = getUsers()

  let filtered = allUserProducts

  if (filter === "active") {
    filtered = allUserProducts.filter((p) => p.is_active && p.status !== "pending" && p.status !== "rejected")
  } else if (filter === "pending") {
    filtered = allUserProducts.filter((p) => p.status === "pending")
  } else if (filter === "rejected") {
    filtered = allUserProducts.filter((p) => p.status === "rejected")
  }

  renderProductsTable(filtered, users)
}

// Approve Product
function approveProduct(id) {
  const products = getUserProducts()
  const product = products.find((p) => p.id === id)

  if (product) {
    product.status = "approved"
    product.is_active = true
    localStorage.setItem("userProducts", JSON.stringify(products))
    loadUserProductsTable()
    alert("تمت الموافقة على المنتج!")
  }
}

// Reject Product
function rejectProduct(id) {
  const reason = prompt("سبب الرفض (اختياري):")
  const products = getUserProducts()
  const product = products.find((p) => p.id === id)

  if (product) {
    product.status = "rejected"
    product.is_active = false
    product.rejection_reason = reason
    localStorage.setItem("userProducts", JSON.stringify(products))
    loadUserProductsTable()
    alert("تم رفض المنتج!")
  }
}

// Toggle Product Status
function toggleProductStatus(id) {
  const products = getUserProducts()
  const product = products.find((p) => p.id === id)

  if (product) {
    product.is_active = !product.is_active
    localStorage.setItem("userProducts", JSON.stringify(products))
    loadUserProductsTable()
  }
}

// Delete Product
function deleteProduct(id) {
  if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return

  let products = getUserProducts()
  products = products.filter((p) => p.id !== id)
  localStorage.setItem("userProducts", JSON.stringify(products))
  loadUserProductsTable()
  alert("تم حذف المنتج بنجاح!")
}

// Helper Functions
function getUsers() {
  return JSON.parse(localStorage.getItem("users") || "[]")
}

function getUserProducts() {
  return JSON.parse(localStorage.getItem("userProducts") || "[]")
}

// Logout
function logout() {
  if (confirm("هل تريد تسجيل الخروج؟")) {
    localStorage.removeItem("currentUser")
    window.location.href = "../login.html"
  }
}

// Initialize
document.addEventListener("DOMContentLoaded", loadUserProductsTable)
