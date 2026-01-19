// Categories Admin JavaScript

// Add Category Form
document.getElementById("addCategoryForm").addEventListener("submit", (e) => {
  e.preventDefault()

  const nameAr = document.getElementById("categoryNameAr").value
  const nameEn = document.getElementById("categoryNameEn").value
  const icon = document.getElementById("categoryIcon").value || "fas fa-box"
  const iconUrl = document.getElementById("categoryIconUrl").value

  const categories = getCategories()

  const newCategory = {
    id: categories.length > 0 ? Math.max(...categories.map((c) => c.id)) + 1 : 1,
    name_en: nameEn,
    name_ar: nameAr,
    icon_class: icon.startsWith("fa") ? icon : "",
    icon: icon.startsWith("fa") ? "" : icon,
    icon_url: iconUrl,
    created_at: new Date().toISOString(),
  }

  categories.push(newCategory)
  localStorage.setItem("categories", JSON.stringify(categories))

  alert("تم إضافة القسم بنجاح!")
  document.getElementById("addCategoryForm").reset()
  loadCategoriesTable()
})

// Load Categories Table
function loadCategoriesTable() {
  const categories = getCategories()
  const tbody = document.getElementById("categoriesTable")
  const countSpan = document.getElementById("categoriesCount")

  countSpan.textContent = categories.length

  if (categories.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">لا توجد أقسام</td></tr>'
    return
  }

  const ourProducts = getOurProducts()
  const userProducts = getUserProducts()

  tbody.innerHTML = categories
    .map((cat) => {
      const productCount = [...ourProducts, ...userProducts].filter((p) => p.category_id === cat.id).length

      // Determine icon display
      let iconDisplay = ""
      if (cat.icon_url) {
        iconDisplay = `<img src="${cat.icon_url}" style="width: 32px; height: 32px; object-fit: contain;">`
      } else if (cat.icon_class) {
        iconDisplay = `<i class="${cat.icon_class}" style="font-size: 24px; color: var(--primary);"></i>`
      } else if (cat.icon) {
        iconDisplay = `<span style="font-size: 24px;">${cat.icon}</span>`
      } else {
        iconDisplay = `<i class="fas fa-box" style="font-size: 24px; color: var(--primary);"></i>`
      }

      return `
        <tr>
            <td>${cat.id}</td>
            <td>${iconDisplay}</td>
            <td><strong>${cat.name_ar}</strong></td>
            <td>${cat.name_en || cat.name || "-"}</td>
            <td><span class="badge">${productCount}</span></td>
            <td>
                <button class="btn-icon edit" onclick="editCategory(${cat.id})" title="تعديل">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon delete" onclick="deleteCategory(${cat.id})" title="حذف">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `
    })
    .join("")
}

// Edit Category
function editCategory(id) {
  const categories = getCategories()
  const category = categories.find((c) => c.id === id)

  if (!category) return

  const nameAr = prompt("اسم القسم بالعربية:", category.name_ar)
  if (!nameAr) return

  const nameEn = prompt("اسم القسم بالإنجليزية:", category.name_en || category.name)
  if (!nameEn) return

  const icon = prompt("الأيقونة (Class أو Emoji):", category.icon_class || category.icon)
  const iconUrl = prompt("رابط صورة الأيقونة:", category.icon_url || "")

  category.name_ar = nameAr
  category.name_en = nameEn
  category.name = nameEn
  if (icon) {
    if (icon.startsWith("fa")) {
      category.icon_class = icon
      category.icon = ""
    } else {
      category.icon = icon
      category.icon_class = ""
    }
  }
  category.icon_url = iconUrl

  localStorage.setItem("categories", JSON.stringify(categories))
  loadCategoriesTable()
  alert("تم تحديث القسم بنجاح!")
}

// Delete Category
function deleteCategory(id) {
  if (!confirm("هل أنت متأكد من حذف هذا القسم؟")) return

  let categories = getCategories()
  categories = categories.filter((c) => c.id !== id)
  localStorage.setItem("categories", JSON.stringify(categories))
  loadCategoriesTable()
  alert("تم حذف القسم بنجاح!")
}

// Helper Functions
function getCategories() {
  return JSON.parse(localStorage.getItem("categories") || "[]")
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

// Initialize
document.addEventListener("DOMContentLoaded", loadCategoriesTable)
