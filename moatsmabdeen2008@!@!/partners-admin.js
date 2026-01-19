// Partners Admin JavaScript - Enhanced with Account System

// Generate random password
function generatePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$';
  let password = '';
  for (let i = 0; i < 10; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  document.getElementById('partnerPassword').value = password;
}

// Preview partner logo
let partnerLogoBase64 = '';
function previewPartnerLogo(input) {
  const file = input.files[0];
  const fileName = document.getElementById('logoFileName');
  const preview = document.getElementById('logoPreview');
  
  if (file) {
    fileName.textContent = file.name;
    const reader = new FileReader();
    reader.onload = function(e) {
      partnerLogoBase64 = e.target.result;
      preview.src = partnerLogoBase64;
      preview.style.display = 'block';
    };
    reader.readAsDataURL(file);
  } else {
    fileName.textContent = 'لم يتم اختيار صورة';
    preview.style.display = 'none';
    partnerLogoBase64 = '';
  }
}

// Add Partner Form
document.getElementById("addPartnerForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const username = document.getElementById("partnerUsername").value.toLowerCase().trim();
  const password = document.getElementById("partnerPassword").value;
  const name = document.getElementById("partnerName").value;
  const description = document.getElementById("partnerDescription").value;
  const phone = document.getElementById("partnerPhone").value;
  const whatsapp = document.getElementById("partnerWhatsapp").value;
  const facebook = document.getElementById("partnerFacebook").value;
  const instagram = document.getElementById("partnerInstagram").value;

  // Check if username already exists
  const partners = getPartners();
  if (partners.find(p => p.username === username)) {
    alert('اسم المستخدم موجود مسبقاً، اختر اسماً آخر');
    return;
  }

  // Use uploaded image or placeholder
  const logo = partnerLogoBase64 || '/placeholder.svg?height=100&width=100';

  const newPartner = {
    id: partners.length > 0 ? Math.max(...partners.map((p) => p.id)) + 1 : 1,
    username,
    password,
    name,
    logo_url: logo,
    description,
    phone,
    whatsapp,
    facebook,
    instagram,
    is_active: true,
    created_at: new Date().toISOString(),
  };

  partners.push(newPartner);
  savePartners(partners);

  // Show success message with credentials
  const dashboardUrl = `partner-dashboard.html?id=${newPartner.id}`;
  alert(`تم إضافة الشركة بنجاح!\n\n` +
        `بيانات الدخول:\n` +
        `اسم المستخدم: ${username}\n` +
        `كلمة السر: ${password}\n\n` +
        `رابط لوحة التحكم: ${dashboardUrl}`);
  
  document.getElementById("addPartnerForm").reset();
  document.getElementById('logoFileName').textContent = 'لم يتم اختيار صورة';
  document.getElementById('logoPreview').style.display = 'none';
  partnerLogoBase64 = '';
  loadPartnersTable();
});

// Load Partners Table
function loadPartnersTable() {
  const partners = getPartners();
  const tbody = document.getElementById("partnersTable");
  const countSpan = document.getElementById("partnersCount");

  countSpan.textContent = partners.length;

  if (partners.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">لا توجد شركات</td></tr>';
    return;
  }

  const userProducts = getUserProducts();

  tbody.innerHTML = partners.map((partner) => {
    const productCount = userProducts.filter((p) => p.partner_id === partner.id).length;
    const dashboardUrl = `../partner-dashboard.html?id=${partner.id}`;
    const storeUrl = `../partner-store.html?id=${partner.id}`;

    return `
      <tr>
        <td>${partner.id}</td>
        <td>
          <img src="${partner.logo_url}" 
               style="width: 50px; height: 50px; object-fit: contain; background: var(--gray-100); border-radius: 8px; padding: 5px;"
               onerror="this.src='/placeholder.svg?height=50&width=50'">
        </td>
        <td>
          <strong>${partner.name}</strong>
          <br><small style="color: var(--text-muted);">@${partner.username}</small>
        </td>
        <td>
          <div class="credentials-info">
            <span class="credential-item">
              <i class="fas fa-user"></i> ${partner.username}
            </span>
            <span class="credential-item password-hidden" onclick="togglePassword(this, '${partner.password}')">
              <i class="fas fa-key"></i> ********
            </span>
          </div>
        </td>
        <td>
          <div class="dashboard-links">
            <button class="btn-copy-link" onclick="copyToClipboard('${window.location.origin}/partner-dashboard.html?id=${partner.id}')" title="نسخ رابط لوحة التحكم">
              <i class="fas fa-copy"></i> نسخ الرابط
            </button>
            <a href="${dashboardUrl}" target="_blank" class="btn-open-link" title="فتح لوحة التحكم">
              <i class="fas fa-external-link-alt"></i>
            </a>
          </div>
        </td>
        <td><span class="badge primary">${productCount}</span></td>
        <td>
          <button class="btn-icon view" onclick="window.open('${storeUrl}', '_blank')" title="عرض المتجر">
            <i class="fas fa-store"></i>
          </button>
          <button class="btn-icon edit" onclick="editPartner(${partner.id})" title="تعديل">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn-icon delete" onclick="deletePartner(${partner.id})" title="حذف">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

// Toggle password visibility
function togglePassword(element, password) {
  if (element.classList.contains('password-hidden')) {
    element.innerHTML = `<i class="fas fa-key"></i> ${password}`;
    element.classList.remove('password-hidden');
  } else {
    element.innerHTML = `<i class="fas fa-key"></i> ********`;
    element.classList.add('password-hidden');
  }
}

// Copy to clipboard
function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    alert('تم نسخ الرابط!');
  }).catch(() => {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    alert('تم نسخ الرابط!');
  });
}

// View Partner Products
function viewPartnerProducts(partnerId) {
  window.location.href = `../partner-store.html?id=${partnerId}`;
}

// Edit Partner
function editPartner(id) {
  const partners = getPartners();
  const partner = partners.find((p) => p.id === id);

  if (!partner) return;

  const name = prompt("اسم الشركة:", partner.name);
  if (!name) return;

  const password = prompt("كلمة السر الجديدة (اتركها فارغة للإبقاء على القديمة):", "");
  const phone = prompt("رقم الهاتف:", partner.phone || "");
  const whatsapp = prompt("رقم الواتساب:", partner.whatsapp || "");

  partner.name = name;
  if (password) partner.password = password;
  partner.phone = phone;
  partner.whatsapp = whatsapp;

  savePartners(partners);
  loadPartnersTable();
  alert("تم تحديث الشركة بنجاح!");
}

// Delete Partner
function deletePartner(id) {
  if (!confirm("هل أنت متأكد من حذف هذه الشركة؟ سيتم حذف جميع منتجاتها أيضاً.")) return;

  let partners = getPartners();
  partners = partners.filter((p) => p.id !== id);
  savePartners(partners);

  // Delete partner products
  let userProducts = getUserProducts();
  userProducts = userProducts.filter((p) => p.partner_id !== id);
  localStorage.setItem("userProducts", JSON.stringify(userProducts));

  loadPartnersTable();
  alert("تم حذف الشركة بنجاح!");
}

// Helper Functions
function getPartners() {
  let partners = JSON.parse(localStorage.getItem("partners") || "[]");
  // Remove "abdeen" partner if exists
  const filteredPartners = partners.filter(p => p.name !== "abdeen" && p.username !== "abdeen");
  if (filteredPartners.length !== partners.length) {
    localStorage.setItem("partners", JSON.stringify(filteredPartners));
    partners = filteredPartners;
  }
  return partners;
}

function savePartners(partners) {
  localStorage.setItem("partners", JSON.stringify(partners));
}

function getUserProducts() {
  return JSON.parse(localStorage.getItem("userProducts") || "[]");
}

// Logout
function logout() {
  if (confirm("هل تريد تسجيل الخروج؟")) {
    localStorage.removeItem("currentUser");
    window.location.href = "../login.html";
  }
}

// Initialize
document.addEventListener("DOMContentLoaded", loadPartnersTable);
