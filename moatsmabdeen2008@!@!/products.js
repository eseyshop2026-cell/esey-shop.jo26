// Products Admin JavaScript - Enhanced with Image Upload

let productImageBase64 = '';
let editImageBase64 = '';

// Preview product image
function previewProductImage(input) {
  const file = input.files[0];
  const fileName = document.getElementById('imageFileName');
  const preview = document.getElementById('productImagePreview');
  
  if (file) {
    fileName.textContent = file.name;
    const reader = new FileReader();
    reader.onload = function(e) {
      productImageBase64 = e.target.result;
      preview.src = productImageBase64;
      preview.style.display = 'block';
    };
    reader.readAsDataURL(file);
  } else {
    fileName.textContent = 'لم يتم اختيار صورة';
    preview.style.display = 'none';
    productImageBase64 = '';
  }
}

// Preview edit image
function previewEditImage(input) {
  const file = input.files[0];
  const preview = document.getElementById('editProductImagePreview');
  
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      editImageBase64 = e.target.result;
      preview.src = editImageBase64;
      preview.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }
}

// Load Categories for Select
function loadCategoryOptions() {
  const categories = getCategories();
  const select = document.getElementById("productCategory");
  const editSelect = document.getElementById("editProductCategory");

  const options = categories.map((cat) => `<option value="${cat.id}">${cat.name_ar}</option>`).join("");

  if (select) select.innerHTML = '<option value="">اختر القسم</option>' + options;
  if (editSelect) editSelect.innerHTML = '<option value="">اختر القسم</option>' + options;
}

// Add Product Form
document.getElementById("addProductForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("productName").value;
  const price = Number.parseFloat(document.getElementById("productPrice").value);
  const categoryId = Number.parseInt(document.getElementById("productCategory").value);
  const description = document.getElementById("productDescription").value;
  const isFeatured = document.getElementById("productFeatured").checked;
  const isActive = document.getElementById("productActive").checked;
  
  // Use uploaded image or placeholder
  const imageUrl = productImageBase64 || "/placeholder.svg?height=280&width=280";

  const products = getOurProducts();

  const newProduct = {
    id: products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1,
    name,
    price,
    category_id: categoryId,
    image_url: imageUrl,
    description,
    is_featured: isFeatured,
    is_active: isActive,
    views: 0,
    created_at: new Date().toISOString(),
  };

  products.push(newProduct);
  localStorage.setItem("ourProducts", JSON.stringify(products));

  alert("تم إضافة المنتج بنجاح!");
  document.getElementById("addProductForm").reset();
  document.getElementById("productActive").checked = true;
  document.getElementById('imageFileName').textContent = 'لم يتم اختيار صورة';
  document.getElementById('productImagePreview').style.display = 'none';
  productImageBase64 = '';
  loadProductsTable();
});

// Load Products Table
function loadProductsTable() {
  const products = getOurProducts();
  const categories = getCategories();
  const tbody = document.getElementById("productsTable");
  const countSpan = document.getElementById("productsCount");

  countSpan.textContent = products.length;

  if (products.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">لا توجد منتجات</td></tr>';
    return;
  }

  tbody.innerHTML = products
    .map((product) => {
      const category = categories.find((c) => c.id === product.category_id);
      return `
        <tr>
            <td>${product.id}</td>
            <td>
                <img src="${product.image_url || "/placeholder.svg?height=50&width=50"}" 
                     style="width: 50px; height: 50px; object-fit: cover; border-radius: 8px;"
                     onerror="this.src='/placeholder.svg?height=50&width=50'">
            </td>
            <td>
                <strong>${product.name}</strong>
                ${product.is_featured ? '<span class="badge featured"><i class="fas fa-star"></i> مميز</span>' : ""}
            </td>
            <td>${category ? category.name_ar : "-"}</td>
            <td><strong>${product.price}</strong> د.أ</td>
            <td><i class="fas fa-eye"></i> ${product.views || 0}</td>
            <td>
                <span class="status-badge ${product.is_active ? "active" : "inactive"}">
                    ${product.is_active ? "نشط" : "غير نشط"}
                </span>
            </td>
            <td>
                <button class="btn-icon edit" onclick="editProduct(${product.id})" title="تعديل">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon toggle" onclick="toggleProductStatus(${product.id})" title="تغيير الحالة">
                    <i class="fas fa-toggle-${product.is_active ? "on" : "off"}"></i>
                </button>
                <button class="btn-icon delete" onclick="deleteProduct(${product.id})" title="حذف">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `;
    })
    .join("");
}

// Search Products
function searchProducts() {
  const query = document.getElementById('searchProducts').value.toLowerCase();
  const products = getOurProducts();
  const categories = getCategories();
  const tbody = document.getElementById("productsTable");
  
  const filtered = products.filter(p => 
    p.name.toLowerCase().includes(query) || 
    (p.description && p.description.toLowerCase().includes(query))
  );
  
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">لا توجد نتائج</td></tr>';
    return;
  }
  
  tbody.innerHTML = filtered.map((product) => {
    const category = categories.find((c) => c.id === product.category_id);
    return `
      <tr>
          <td>${product.id}</td>
          <td>
              <img src="${product.image_url || "/placeholder.svg?height=50&width=50"}" 
                   style="width: 50px; height: 50px; object-fit: cover; border-radius: 8px;"
                   onerror="this.src='/placeholder.svg?height=50&width=50'">
          </td>
          <td>
              <strong>${product.name}</strong>
              ${product.is_featured ? '<span class="badge featured"><i class="fas fa-star"></i> مميز</span>' : ""}
          </td>
          <td>${category ? category.name_ar : "-"}</td>
          <td><strong>${product.price}</strong> د.أ</td>
          <td><i class="fas fa-eye"></i> ${product.views || 0}</td>
          <td>
              <span class="status-badge ${product.is_active ? "active" : "inactive"}">
                  ${product.is_active ? "نشط" : "غير نشط"}
              </span>
          </td>
          <td>
              <button class="btn-icon edit" onclick="editProduct(${product.id})" title="تعديل">
                  <i class="fas fa-edit"></i>
              </button>
              <button class="btn-icon toggle" onclick="toggleProductStatus(${product.id})" title="تغيير الحالة">
                  <i class="fas fa-toggle-${product.is_active ? "on" : "off"}"></i>
              </button>
              <button class="btn-icon delete" onclick="deleteProduct(${product.id})" title="حذف">
                  <i class="fas fa-trash"></i>
              </button>
          </td>
      </tr>
    `;
  }).join("");
}

// Edit Product
function editProduct(id) {
  const products = getOurProducts();
  const product = products.find((p) => p.id === id);

  if (!product) return;

  document.getElementById("editProductId").value = product.id;
  document.getElementById("editProductName").value = product.name;
  document.getElementById("editProductPrice").value = product.price;
  document.getElementById("editProductCategory").value = product.category_id;
  document.getElementById("editProductDescription").value = product.description || "";
  document.getElementById("editProductFeatured").checked = product.is_featured;
  
  // Show current image
  const preview = document.getElementById("editProductImagePreview");
  if (product.image_url) {
    preview.src = product.image_url;
    preview.style.display = 'block';
  } else {
    preview.style.display = 'none';
  }
  editImageBase64 = '';

  document.getElementById("editProductModal").classList.add("active");
}

function closeEditModal() {
  document.getElementById("editProductModal").classList.remove("active");
}

// Edit Product Form Submit
document.getElementById("editProductForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const id = Number.parseInt(document.getElementById("editProductId").value);
  const products = getOurProducts();
  const productIndex = products.findIndex((p) => p.id === id);

  if (productIndex === -1) return;

  products[productIndex] = {
    ...products[productIndex],
    name: document.getElementById("editProductName").value,
    price: Number.parseFloat(document.getElementById("editProductPrice").value),
    category_id: Number.parseInt(document.getElementById("editProductCategory").value),
    image_url: editImageBase64 || products[productIndex].image_url,
    description: document.getElementById("editProductDescription").value,
    is_featured: document.getElementById("editProductFeatured").checked,
  };

  localStorage.setItem("ourProducts", JSON.stringify(products));
  closeEditModal();
  loadProductsTable();
  alert("تم تحديث المنتج بنجاح!");
});

// Toggle Product Status
function toggleProductStatus(id) {
  const products = getOurProducts();
  const product = products.find((p) => p.id === id);

  if (product) {
    product.is_active = !product.is_active;
    localStorage.setItem("ourProducts", JSON.stringify(products));
    loadProductsTable();
  }
}

// Delete Product
function deleteProduct(id) {
  if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;

  let products = getOurProducts();
  products = products.filter((p) => p.id !== id);
  localStorage.setItem("ourProducts", JSON.stringify(products));
  loadProductsTable();
  alert("تم حذف المنتج بنجاح!");
}

// Helper Functions
function getCategories() {
  const saved = localStorage.getItem('categories');
  if (saved) return JSON.parse(saved);
  
  return [
    { id: 1, name_en: 'Electronics', name_ar: 'الإلكترونيات', icon_class: 'fas fa-mobile-alt' },
    { id: 2, name_en: 'Smart Devices', name_ar: 'الأجهزة الذكية', icon_class: 'fas fa-watch' },
    { id: 3, name_en: 'Computers', name_ar: 'الحواسيب', icon_class: 'fas fa-laptop' },
    { id: 4, name_en: 'Phones', name_ar: 'الهواتف', icon_class: 'fas fa-phone' },
    { id: 5, name_en: 'Fashion', name_ar: 'الأزياء', icon_class: 'fas fa-tshirt' },
    { id: 6, name_en: 'Home', name_ar: 'المنزل', icon_class: 'fas fa-home' }
  ];
}

function getOurProducts() {
  return JSON.parse(localStorage.getItem("ourProducts") || "[]");
}

// Logout
function logout() {
  if (confirm("هل تريد تسجيل الخروج؟")) {
    localStorage.removeItem("currentUser");
    window.location.href = "../login.html";
  }
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  loadCategoryOptions();
  loadProductsTable();
});
