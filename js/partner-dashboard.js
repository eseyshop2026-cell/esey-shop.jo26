// Partner Dashboard JavaScript

let currentPartner = null;
let productImageBase64 = '';
let editImageBase64 = '';

// Check if partner is logged in
function checkAuth() {
  const urlParams = new URLSearchParams(window.location.search);
  const partnerId = urlParams.get('id');
  
  // Check if already logged in via session
  const session = JSON.parse(localStorage.getItem('partnerSession') || 'null');
  
  if (session && session.partnerId) {
    const partners = getPartners();
    currentPartner = partners.find(p => p.id === session.partnerId);
    if (currentPartner) {
      showDashboard();
      return;
    }
  }
  
  // If partnerId in URL, prefill but still require login
  if (partnerId) {
    const partners = getPartners();
    const partner = partners.find(p => p.id === parseInt(partnerId));
    if (partner) {
      document.getElementById('loginUsername').value = partner.username;
    }
  }
  
  showLoginScreen();
}

// Show login screen
function showLoginScreen() {
  document.getElementById('loginScreen').style.display = 'flex';
  document.getElementById('dashboardScreen').style.display = 'none';
}

// Show dashboard
function showDashboard() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('dashboardScreen').style.display = 'block';
  loadPartnerData();
  loadCategories();
  loadMyProducts();
}

// Partner Login
document.getElementById('partnerLoginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  
  const username = document.getElementById('loginUsername').value.toLowerCase().trim();
  const password = document.getElementById('loginPassword').value;
  const errorEl = document.getElementById('loginError');
  
  const partners = getPartners();
  const partner = partners.find(p => p.username === username && p.password === password);
  
  if (partner) {
    if (!partner.is_active) {
      errorEl.textContent = 'حسابك غير مفعل، تواصل مع الإدارة';
      return;
    }
    
    currentPartner = partner;
    localStorage.setItem('partnerSession', JSON.stringify({ partnerId: partner.id }));
    errorEl.textContent = '';
    showDashboard();
  } else {
    errorEl.textContent = 'اسم المستخدم أو كلمة السر غير صحيحة';
  }
});

// Load partner data
function loadPartnerData() {
  if (!currentPartner) return;
  
  document.getElementById('partnerName').textContent = currentPartner.name;
  document.getElementById('partnerLogo').src = currentPartner.logo_url || '/placeholder.svg';
  document.getElementById('viewStoreLink').href = `partner-store.html?id=${currentPartner.id}`;
  
  // Load store settings
  document.getElementById('settingsPhone').value = currentPartner.phone || '';
  document.getElementById('settingsWhatsapp').value = currentPartner.whatsapp || '';
  document.getElementById('settingsFacebook').value = currentPartner.facebook || '';
  document.getElementById('settingsInstagram').value = currentPartner.instagram || '';
  document.getElementById('settingsDescription').value = currentPartner.description || '';
  
  // Calculate stats
  const products = getUserProducts().filter(p => p.partner_id === currentPartner.id);
  const totalViews = products.reduce((sum, p) => sum + (p.views || 0), 0);
  
  document.getElementById('totalProducts').textContent = products.length;
  document.getElementById('totalViews').textContent = totalViews;
}

// Load categories
function loadCategories() {
  const categories = getCategories();
  const select = document.getElementById('productCategory');
  const editSelect = document.getElementById('editProductCategory');
  
  const options = categories.map(cat => `<option value="${cat.id}">${cat.name_ar}</option>`).join('');
  
  if (select) select.innerHTML = '<option value="">اختر القسم</option>' + options;
  if (editSelect) editSelect.innerHTML = '<option value="">اختر القسم</option>' + options;
}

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
  const preview = document.getElementById('editImagePreview');
  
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

// Add Product
document.getElementById('addProductForm').addEventListener('submit', (e) => {
  e.preventDefault();
  
  if (!currentPartner) return;
  
  const name = document.getElementById('productName').value;
  const price = parseFloat(document.getElementById('productPrice').value);
  const categoryId = parseInt(document.getElementById('productCategory').value);
  const description = document.getElementById('productDescription').value;
  const imageUrl = productImageBase64 || '/placeholder.svg?height=280&width=280';
  
  const products = getUserProducts();
  
  const newProduct = {
    id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
    partner_id: currentPartner.id,
    name,
    price,
    category_id: categoryId,
    image_url: imageUrl,
    description,
    is_active: true,
    is_featured: false,
    views: 0,
    created_at: new Date().toISOString()
  };
  
  products.push(newProduct);
  localStorage.setItem('userProducts', JSON.stringify(products));
  
  alert('تم إضافة المنتج بنجاح!');
  document.getElementById('addProductForm').reset();
  document.getElementById('imageFileName').textContent = 'لم يتم اختيار صورة';
  document.getElementById('productImagePreview').style.display = 'none';
  productImageBase64 = '';
  
  loadMyProducts();
  loadPartnerData();
});

// Load my products
function loadMyProducts() {
  if (!currentPartner) return;
  
  const products = getUserProducts().filter(p => p.partner_id === currentPartner.id);
  const categories = getCategories();
  const grid = document.getElementById('myProductsGrid');
  const countSpan = document.getElementById('productsCount');
  
  countSpan.textContent = products.length;
  
  if (products.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-box-open"></i>
        <h3>لا توجد منتجات</h3>
        <p>أضف أول منتج لك من النموذج أعلاه</p>
      </div>
    `;
    return;
  }
  
  grid.innerHTML = products.map(product => {
    const category = categories.find(c => c.id === product.category_id);
    return `
      <div class="product-card-dashboard">
        <img src="${product.image_url || '/placeholder.svg'}" alt="${product.name}" class="product-img">
        <div class="product-details">
          <h3>${product.name}</h3>
          <p class="product-category">${category ? category.name_ar : 'غير محدد'}</p>
          <p class="product-price">${product.price} د.أ</p>
          <div class="product-stats">
            <span><i class="fas fa-eye"></i> ${product.views || 0}</span>
            <span class="status ${product.is_active ? 'active' : 'inactive'}">
              ${product.is_active ? 'نشط' : 'متوقف'}
            </span>
          </div>
        </div>
        <div class="product-actions">
          <button class="btn-action edit" onclick="editProduct(${product.id})" title="تعديل">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn-action toggle" onclick="toggleProduct(${product.id})" title="تغيير الحالة">
            <i class="fas fa-toggle-${product.is_active ? 'on' : 'off'}"></i>
          </button>
          <button class="btn-action delete" onclick="deleteProduct(${product.id})" title="حذف">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// Edit Product
function editProduct(id) {
  const products = getUserProducts();
  const product = products.find(p => p.id === id);
  
  if (!product) return;
  
  document.getElementById('editProductId').value = product.id;
  document.getElementById('editProductName').value = product.name;
  document.getElementById('editProductPrice').value = product.price;
  document.getElementById('editProductCategory').value = product.category_id;
  document.getElementById('editProductDescription').value = product.description || '';
  document.getElementById('editImagePreview').src = product.image_url || '';
  document.getElementById('editImagePreview').style.display = product.image_url ? 'block' : 'none';
  editImageBase64 = '';
  
  document.getElementById('editProductModal').classList.add('active');
}

function closeEditModal() {
  document.getElementById('editProductModal').classList.remove('active');
}

// Edit Product Form Submit
document.getElementById('editProductForm').addEventListener('submit', (e) => {
  e.preventDefault();
  
  const id = parseInt(document.getElementById('editProductId').value);
  const products = getUserProducts();
  const productIndex = products.findIndex(p => p.id === id);
  
  if (productIndex === -1) return;
  
  products[productIndex] = {
    ...products[productIndex],
    name: document.getElementById('editProductName').value,
    price: parseFloat(document.getElementById('editProductPrice').value),
    category_id: parseInt(document.getElementById('editProductCategory').value),
    description: document.getElementById('editProductDescription').value,
    image_url: editImageBase64 || products[productIndex].image_url
  };
  
  localStorage.setItem('userProducts', JSON.stringify(products));
  closeEditModal();
  loadMyProducts();
  alert('تم تحديث المنتج بنجاح!');
});

// Toggle Product
function toggleProduct(id) {
  const products = getUserProducts();
  const product = products.find(p => p.id === id);
  
  if (product) {
    product.is_active = !product.is_active;
    localStorage.setItem('userProducts', JSON.stringify(products));
    loadMyProducts();
  }
}

// Delete Product
function deleteProduct(id) {
  if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
  
  let products = getUserProducts();
  products = products.filter(p => p.id !== id);
  localStorage.setItem('userProducts', JSON.stringify(products));
  loadMyProducts();
  loadPartnerData();
  alert('تم حذف المنتج بنجاح!');
}

// Save Store Settings
document.getElementById('storeSettingsForm').addEventListener('submit', (e) => {
  e.preventDefault();
  
  if (!currentPartner) return;
  
  const partners = getPartners();
  const partnerIndex = partners.findIndex(p => p.id === currentPartner.id);
  
  if (partnerIndex === -1) return;
  
  partners[partnerIndex] = {
    ...partners[partnerIndex],
    phone: document.getElementById('settingsPhone').value,
    whatsapp: document.getElementById('settingsWhatsapp').value,
    facebook: document.getElementById('settingsFacebook').value,
    instagram: document.getElementById('settingsInstagram').value,
    description: document.getElementById('settingsDescription').value
  };
  
  localStorage.setItem('partners', JSON.stringify(partners));
  currentPartner = partners[partnerIndex];
  alert('تم حفظ الإعدادات بنجاح!');
});

// Logout
function logoutPartner() {
  if (confirm('هل تريد تسجيل الخروج؟')) {
    localStorage.removeItem('partnerSession');
    currentPartner = null;
    showLoginScreen();
  }
}

// Helper Functions
function getPartners() {
  return JSON.parse(localStorage.getItem('partners') || '[]');
}

function getUserProducts() {
  return JSON.parse(localStorage.getItem('userProducts') || '[]');
}

function getCategories() {
  const saved = localStorage.getItem('categories');
  if (saved) return JSON.parse(saved);
  
  return [
    { id: 1, name_en: 'Electronics', name_ar: 'الإلكترونيات' },
    { id: 2, name_en: 'Smart Devices', name_ar: 'الأجهزة الذكية' },
    { id: 3, name_en: 'Computers', name_ar: 'الحواسيب' },
    { id: 4, name_en: 'Phones', name_ar: 'الهواتف' },
    { id: 5, name_en: 'Fashion', name_ar: 'الأزياء' },
    { id: 6, name_en: 'Home', name_ar: 'المنزل' },
    { id: 7, name_en: 'Sports', name_ar: 'الرياضة' },
    { id: 8, name_en: 'Books', name_ar: 'الكتب' }
  ];
}

// Initialize
document.addEventListener('DOMContentLoaded', checkAuth);
