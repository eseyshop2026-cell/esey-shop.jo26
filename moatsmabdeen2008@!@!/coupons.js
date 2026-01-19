// Coupons Admin JavaScript

// Load Coupons
function loadCoupons() {
  const coupons = JSON.parse(localStorage.getItem("discountCoupons") || "[]")
  const tbody = document.getElementById("couponsTable")

  if (coupons.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">لا توجد كوبونات</td></tr>'
    return
  }

  tbody.innerHTML = coupons
    .map(
      (coupon) => `
        <tr>
            <td><strong class="coupon-code">${coupon.code}</strong></td>
            <td>${coupon.discount_percentage ? coupon.discount_percentage + "%" : "-"}</td>
            <td>${coupon.discount_amount ? coupon.discount_amount + " د.أ" : "-"}</td>
            <td>${coupon.current_uses || 0} / ${coupon.max_uses || "∞"}</td>
            <td>${coupon.expires_at ? new Date(coupon.expires_at).toLocaleDateString("ar") : "غير محدد"}</td>
            <td>
                <span class="status-badge ${coupon.is_active ? "active" : "inactive"}">
                    ${coupon.is_active ? "نشط" : "غير نشط"}
                </span>
            </td>
            <td>
                <button class="btn-icon toggle" onclick="toggleCouponStatus(${coupon.id})" title="تغيير الحالة">
                    <i class="fas fa-toggle-${coupon.is_active ? "on" : "off"}"></i>
                </button>
                <button class="btn-icon delete" onclick="deleteCoupon(${coupon.id})" title="حذف">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `,
    )
    .join("")
}

// Open Add Coupon Modal
function openAddCouponModal() {
  document.getElementById("addCouponModal").classList.add("active")
}

// Close Add Coupon Modal
function closeAddCouponModal() {
  document.getElementById("addCouponModal").classList.remove("active")
  document.getElementById("addCouponForm").reset()
  document.getElementById("percentageGroup").style.display = "block"
  document.getElementById("amountGroup").style.display = "none"
}

// Toggle Discount Type
function toggleDiscountType() {
  const type = document.getElementById("discountType").value
  const percentageGroup = document.getElementById("percentageGroup")
  const amountGroup = document.getElementById("amountGroup")

  if (type === "percentage") {
    percentageGroup.style.display = "block"
    amountGroup.style.display = "none"
    document.getElementById("discountPercentage").required = true
    document.getElementById("discountAmount").required = false
  } else {
    percentageGroup.style.display = "none"
    amountGroup.style.display = "block"
    document.getElementById("discountPercentage").required = false
    document.getElementById("discountAmount").required = true
  }
}

// Add Coupon Form
document.getElementById("addCouponForm").addEventListener("submit", (e) => {
  e.preventDefault()

  const coupons = JSON.parse(localStorage.getItem("discountCoupons") || "[]")
  const code = document.getElementById("couponCode").value.trim().toUpperCase()

  if (coupons.find((c) => c.code === code)) {
    alert("هذا الكود مستخدم بالفعل")
    return
  }

  const discountType = document.getElementById("discountType").value
  const newCoupon = {
    id: Date.now(),
    code: code,
    discount_percentage:
      discountType === "percentage" ? Number.parseInt(document.getElementById("discountPercentage").value) : null,
    discount_amount:
      discountType === "amount" ? Number.parseFloat(document.getElementById("discountAmount").value) : null,
    max_uses: document.getElementById("maxUses").value
      ? Number.parseInt(document.getElementById("maxUses").value)
      : null,
    current_uses: 0,
    expires_at: document.getElementById("expiresAt").value || null,
    is_active: true,
    created_at: new Date().toISOString(),
  }

  coupons.push(newCoupon)
  localStorage.setItem("discountCoupons", JSON.stringify(coupons))

  closeAddCouponModal()
  loadCoupons()
  alert("تم إضافة الكوبون بنجاح")
})

// Toggle Coupon Status
function toggleCouponStatus(id) {
  const coupons = JSON.parse(localStorage.getItem("discountCoupons") || "[]")
  const coupon = coupons.find((c) => c.id === id)
  if (coupon) {
    coupon.is_active = !coupon.is_active
    localStorage.setItem("discountCoupons", JSON.stringify(coupons))
    loadCoupons()
  }
}

// Delete Coupon
function deleteCoupon(id) {
  if (confirm("هل تريد حذف هذا الكوبون؟")) {
    let coupons = JSON.parse(localStorage.getItem("discountCoupons") || "[]")
    coupons = coupons.filter((c) => c.id !== id)
    localStorage.setItem("discountCoupons", JSON.stringify(coupons))
    loadCoupons()
  }
}

// Logout
function logout() {
  if (confirm("هل تريد تسجيل الخروج؟")) {
    localStorage.removeItem("currentUser")
    window.location.href = "../login.html"
  }
}

// Initialize
document.addEventListener("DOMContentLoaded", loadCoupons)
