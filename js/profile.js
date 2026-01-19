// Declare the auth variable or import it as needed
const auth = {
  getCurrentUser: () => {
    // Implementation of getCurrentUser
    return JSON.parse(localStorage.getItem("currentUser") || "{}")
  },
}

function loadProfile() {
  const user = auth.getCurrentUser()
  if (!user) {
    window.location.href = "login.html"
    return
  }

  // Load user data from localStorage
  const users = JSON.parse(localStorage.getItem("users") || "[]")
  const fullUser = users.find((u) => u.id === user.id) || user

  document.getElementById("profileName").textContent = fullUser.name
  document.getElementById("profileEmail").textContent = fullUser.email

  // Fill form
  document.getElementById("profileFormName").value = fullUser.name || ""
  document.getElementById("profileFormPhone").value = fullUser.phone || ""
  document.getElementById("profileFormGovernorate").value = fullUser.governorate || ""
  document.getElementById("profileFormCity").value = fullUser.city || ""
  document.getElementById("profileFormAddress").value = fullUser.address || ""

  loadUserOrders()
}

function showSection(section) {
  document.querySelectorAll(".profile-section").forEach((s) => s.classList.remove("active"))
  document.querySelectorAll(".profile-nav-link").forEach((l) => l.classList.remove("active"))

  document.getElementById(section + "Section").classList.add("active")
  event.target.closest(".profile-nav-link").classList.add("active")
}

if (document.getElementById("profileForm")) {
  document.getElementById("profileForm").addEventListener("submit", (e) => {
    e.preventDefault()

    const user = auth.getCurrentUser()
    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const userIndex = users.findIndex((u) => u.id === user.id)

    if (userIndex !== -1) {
      users[userIndex].name = document.getElementById("profileFormName").value
      users[userIndex].phone = document.getElementById("profileFormPhone").value
      users[userIndex].governorate = document.getElementById("profileFormGovernorate").value
      users[userIndex].city = document.getElementById("profileFormCity").value
      users[userIndex].address = document.getElementById("profileFormAddress").value

      localStorage.setItem("users", JSON.stringify(users))

      const updatedUser = users[userIndex]
      delete updatedUser.password
      localStorage.setItem("currentUser", JSON.stringify(updatedUser))

      alert("تم حفظ التغييرات بنجاح!")
      location.reload()
    }
  })
}

function loadUserOrders() {
  const user = auth.getCurrentUser()
  const orders = JSON.parse(localStorage.getItem("orders") || "[]")
  const userOrders = orders.filter((o) => o.user_id === user.id).reverse()

  const container = document.getElementById("ordersList")
  if (!container) return

  if (userOrders.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: var(--text-light);">لا توجد طلبات حتى الآن</p>'
    return
  }

  container.innerHTML = userOrders
    .map(
      (order) => `
        <div class="order-card">
            <div class="order-header">
                <span class="order-id">طلب #${order.id}</span>
                <span class="order-status ${order.status}">${getStatusText(order.status)}</span>
            </div>
            <div class="order-details">
                <div><strong>المجموع:</strong> ${order.total_price} دينار</div>
                <div><strong>التاريخ:</strong> ${new Date(order.created_at).toLocaleDateString("ar")}</div>
                <div><strong>المحافظة:</strong> ${order.governorate}</div>
                <div><strong>المدينة:</strong> ${order.city}</div>
                <div style="grid-column: 1 / -1;"><strong>العنوان:</strong> ${order.full_address}</div>
                <div style="grid-column: 1 / -1;"><strong>عدد المنتجات:</strong> ${order.items.length}</div>
            </div>
        </div>
    `,
    )
    .join("")
}

function getStatusText(status) {
  const statuses = {
    pending: "قيد المراجعة",
    processing: "قيد التجهيز",
    shipped: "تم الشحن",
    delivered: "تم التوصيل",
    cancelled: "ملغي",
  }
  return statuses[status] || status
}

if (window.location.pathname.includes("profile.html")) {
  loadProfile()
}
