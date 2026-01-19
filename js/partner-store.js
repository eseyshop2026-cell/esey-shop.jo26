// Partner Store Page JavaScript

function loadPartnerStore() {
  const urlParams = new URLSearchParams(window.location.search)
  const partnerId = Number.parseInt(urlParams.get("id"))

  if (!partnerId) {
    window.location.href = "partners.html"
    return
  }

  const partners = JSON.parse(localStorage.getItem("partners") || "[]")
  const partner = partners.find((p) => p.id === partnerId)

  if (!partner) {
    alert("الشركة غير موجودة")
    window.location.href = "partners.html"
    return
  }

  // Load store header
  const headerDiv = document.getElementById("storeHeader")
  if (headerDiv) {
    headerDiv.innerHTML = `
      <div class="container">
        <img src="${partner.logo_url || "/placeholder.svg?height=150&width=150"}" alt="${partner.name}" class="store-logo-large">
        <div class="store-info">
          <h1>${partner.name}</h1>
          <p>${partner.description || "مرحباً بك في متجرنا"}</p>
          <div class="store-contact">
            ${partner.phone ? `<a href="tel:${partner.phone}"><i class="fas fa-phone"></i> ${partner.phone}</a>` : ""}
            ${partner.whatsapp ? `<a href="https://wa.me/${partner.whatsapp}" target="_blank"><i class="fab fa-whatsapp"></i> واتساب</a>` : ""}
            ${partner.facebook ? `<a href="${partner.facebook}" target="_blank"><i class="fab fa-facebook"></i> فيسبوك</a>` : ""}
            ${partner.instagram ? `<a href="${partner.instagram}" target="_blank"><i class="fab fa-instagram"></i> إنستجرام</a>` : ""}
          </div>
        </div>
      </div>
    `
  }

  // Load store products
  loadStoreProducts(partnerId)
}

function loadStoreProducts(partnerId) {
  const userProducts = JSON.parse(localStorage.getItem("userProducts") || "[]")
  const products = userProducts.filter((p) => p.partner_id === partnerId && p.is_active)

  const grid = document.getElementById("storeProducts")
  if (!grid) return

  if (products.length === 0) {
    grid.innerHTML = '<p style="text-align: center; padding: 60px; grid-column: 1/-1;">لا توجد منتجات حالياً</p>'
    return
  }

  grid.innerHTML = products
    .map(
      (product) => `
    <div class="product-card" onclick="window.location.href='user-product.html?id=${product.id}'">
      <img src="${product.image_url || "/placeholder.svg?height=250&width=250"}" alt="${product.name}" class="product-image">
      <div class="product-info">
        <h3>${product.name}</h3>
        <div class="product-price">${product.price} دينار</div>
        <div class="product-views"><i class="fas fa-eye"></i> ${product.views || 0} مشاهدة</div>
      </div>
    </div>
  `,
    )
    .join("")
}

document.addEventListener("DOMContentLoaded", loadPartnerStore)
