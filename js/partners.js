// Partners Page JavaScript

function loadPartners() {
  const partners = getPartners()
  const grid = document.getElementById("partnersGrid")

  if (!grid) return

  if (partners.length === 0) {
    grid.innerHTML = '<p style="text-align: center; padding: 60px; grid-column: 1/-1;">لا توجد شركات مسجلة حالياً</p>'
    return
  }

  grid.innerHTML = partners
    .map(
      (partner) => `
    <div class="partner-card" onclick="window.location.href='partner-store.html?id=${partner.id}'">
      <img src="${partner.logo_url || "/placeholder.svg?height=200&width=400"}" alt="${partner.name}" class="partner-logo">
      <div class="partner-info">
        <h3>${partner.name}</h3>
        <p>${partner.description || "شركة متخصصة في تقديم منتجات عالية الجودة"}</p>
        <div class="partner-contact">
          ${partner.phone ? `<a href="tel:${partner.phone}"><i class="fas fa-phone"></i> ${partner.phone}</a>` : ""}
          ${partner.whatsapp ? `<a href="https://wa.me/${partner.whatsapp}" target="_blank"><i class="fab fa-whatsapp"></i> واتساب</a>` : ""}
        </div>
      </div>
    </div>
  `,
    )
    .join("")
}

function getPartners() {
  let partners = JSON.parse(localStorage.getItem("partners") || "[]")
  // Remove "abdeen" partner if exists
  const filteredPartners = partners.filter(p => p.name !== "abdeen" && p.username !== "abdeen")
  if (filteredPartners.length !== partners.length) {
    localStorage.setItem("partners", JSON.stringify(filteredPartners))
    partners = filteredPartners
  }
  return partners
}

document.addEventListener("DOMContentLoaded", loadPartners)
