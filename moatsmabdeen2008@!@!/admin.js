// Admin Dashboard Scripts

function checkAdminAccess() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null")
  if (!currentUser || !currentUser.isAdmin) {
    alert("يجب تسجيل الدخول كمسؤول للوصول لهذه الصفحة")
    window.location.href = "../login.html"
    return false
  }
  return true
}

// Load Dashboard Stats
function loadDashboardStats() {
  if (!checkAdminAccess()) return

  const users = JSON.parse(localStorage.getItem("users") || "[]")
  const ourProducts = getOurProducts()
  const userProducts = getUserProducts()
  const partners = JSON.parse(localStorage.getItem("partners") || "[]")

  // Calculate total views
  const totalViews = [...ourProducts, ...userProducts].reduce((sum, p) => sum + (p.views || 0), 0)

  // Update stat cards
  const totalUsersEl = document.getElementById("totalUsers")
  const totalProductsEl = document.getElementById("totalProducts")
  const totalPartnersEl = document.getElementById("totalPartners")
  const totalViewsEl = document.getElementById("totalViews")

  if (totalUsersEl) totalUsersEl.textContent = users.length
  if (totalProductsEl) totalProductsEl.textContent = ourProducts.length
  if (totalPartnersEl) totalPartnersEl.textContent = partners.length
  if (totalViewsEl) totalViewsEl.textContent = totalViews

  // Load recent users
  loadRecentUsers(users)

  // Load popular products
  loadPopularProducts(ourProducts, userProducts)
}

function loadRecentUsers(users) {
  const tbody = document.getElementById("recentUsers")
  if (!tbody) return

  const recent = users.slice(-5).reverse()

  if (recent.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">لا يوجد مستخدمون</td></tr>'
    return
  }

  tbody.innerHTML = recent
    .map(
      (user) => `
        <tr>
            <td>
                <div class="user-info">
                    <div class="user-avatar"><i class="fas fa-user"></i></div>
                    <strong>${user.name || "غير محدد"}</strong>
                </div>
            </td>
            <td>${user.email}</td>
            <td>${user.phone || "-"}</td>
            <td>${user.createdAt ? new Date(user.createdAt).toLocaleDateString("ar-JO") : "-"}</td>
        </tr>
    `,
    )
    .join("")
}

function loadPopularProducts(ourProducts, userProducts) {
  const tbody = document.getElementById("popularProducts")
  if (!tbody) return

  const allProducts = [
    ...ourProducts.map((p) => ({ ...p, type: "منتجاتنا" })),
    ...userProducts.map((p) => ({ ...p, type: "السوق الحر" })),
  ]

  const sorted = allProducts.sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 10)

  if (sorted.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">لا توجد منتجات</td></tr>'
    return
  }

  tbody.innerHTML = sorted
    .map(
      (product) => `
        <tr>
            <td><strong>${product.name}</strong></td>
            <td><span class="badge ${product.type === "منتجاتنا" ? "primary" : "secondary"}">${product.type}</span></td>
            <td><i class="fas fa-eye"></i> ${product.views || 0}</td>
            <td><strong>${product.price}</strong> د.أ</td>
        </tr>
    `,
    )
    .join("")
}

function getOurProducts() {
  return JSON.parse(localStorage.getItem("ourProducts") || "[]")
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

// Initialize dashboard
document.addEventListener("DOMContentLoaded", loadDashboardStats)
