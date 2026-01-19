// Load categories
function loadCategories() {
  const categories = JSON.parse(localStorage.getItem("categories") || "[]")
  const select = document.getElementById("productCategory")

  select.innerHTML =
    '<option value="">اختر القسم</option>' +
    categories.map((cat) => `<option value="${cat.id}">${cat.name_ar}</option>`).join("")
}

document.getElementById("addProductForm").addEventListener("submit", (e) => {
  e.preventDefault()

  const user = JSON.parse(localStorage.getItem("currentUser"))
  if (!user) {
    alert("يجب تسجيل الدخول أولاً")
    window.location.href = "login.html"
    return
  }

  const products = JSON.parse(localStorage.getItem("userProducts") || "[]")
  const newProduct = {
    id: Date.now(),
    user_id: user.id,
    name: document.getElementById("productName").value,
    description: document.getElementById("productDescription").value,
    price: Number.parseFloat(document.getElementById("productPrice").value),
    category_id: Number.parseInt(document.getElementById("productCategory").value),
    image_url: document.getElementById("productImage").value,
    company_name: document.getElementById("companyName").value,
    phone: document.getElementById("productPhone").value,
    whatsapp: document.getElementById("productWhatsapp").value,
    facebook: document.getElementById("productFacebook").value,
    instagram: document.getElementById("productInstagram").value,
    views: 0,
    is_active: true,
    created_at: new Date().toISOString(),
  }

  products.push(newProduct)
  localStorage.setItem("userProducts", JSON.stringify(products))

  alert("تم إضافة المنتج بنجاح! سيظهر للجميع الآن")
  window.location.href = "free-market.html"
})

document.addEventListener("DOMContentLoaded", () => {
  loadCategories()
})
