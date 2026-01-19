// Users Admin JavaScript

let allUsers = []

// Load Users Table
function loadUsersTable() {
  allUsers = getUsers()
  const userProducts = getUserProducts()
  const tbody = document.getElementById("usersTable")

  // Update stats
  document.getElementById("totalUsersCount").textContent = allUsers.length
  document.getElementById("activeUsersCount").textContent = allUsers.filter((u) => u.is_active !== false).length

  if (allUsers.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">لا يوجد مستخدمون</td></tr>'
    return
  }

  renderUsersTable(allUsers, userProducts)
}

function renderUsersTable(users, userProducts) {
  const tbody = document.getElementById("usersTable")

  tbody.innerHTML = users
    .map((user, index) => {
      const productCount = userProducts.filter((p) => p.user_id === user.id).length
      const registrationDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString("ar-JO") : "-"

      return `
        <tr>
            <td>${index + 1}</td>
            <td>
                <div class="user-info">
                    <div class="user-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <strong>${user.name || "غير محدد"}</strong>
                </div>
            </td>
            <td>${user.email}</td>
            <td>${user.phone || "-"}</td>
            <td>${registrationDate}</td>
            <td><span class="badge">${productCount}</span></td>
            <td>
                <button class="btn-icon view" onclick="viewUserProducts(${user.id})" title="عرض المنتجات">
                    <i class="fas fa-box-open"></i>
                </button>
                <button class="btn-icon delete" onclick="deleteUser(${user.id})" title="حذف">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `
    })
    .join("")
}

// Search Users
function searchUsers() {
  const query = document.getElementById("searchUsers").value.toLowerCase()
  const userProducts = getUserProducts()

  if (!query) {
    renderUsersTable(allUsers, userProducts)
    return
  }

  const filtered = allUsers.filter(
    (user) =>
      (user.name && user.name.toLowerCase().includes(query)) ||
      user.email.toLowerCase().includes(query) ||
      (user.phone && user.phone.includes(query)),
  )

  renderUsersTable(filtered, userProducts)
}

// View User Products
function viewUserProducts(userId) {
  window.location.href = `user-products.html?user=${userId}`
}

// Delete User
function deleteUser(id) {
  if (!confirm("هل أنت متأكد من حذف هذا المستخدم؟ سيتم حذف جميع منتجاته أيضاً.")) return

  let users = getUsers()
  users = users.filter((u) => u.id !== id)
  localStorage.setItem("users", JSON.stringify(users))

  // Delete user products
  let userProducts = getUserProducts()
  userProducts = userProducts.filter((p) => p.user_id !== id)
  localStorage.setItem("userProducts", JSON.stringify(userProducts))

  loadUsersTable()
  alert("تم حذف المستخدم بنجاح!")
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
document.addEventListener("DOMContentLoaded", loadUsersTable)
