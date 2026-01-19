class ShoppingCart {
  constructor() {
    this.items = JSON.parse(localStorage.getItem("cart") || "[]")
    this.appliedCoupon = null
    this.updateCartCount()
  }

  addItem(product, isUserProduct = false) {
    const existingItem = this.items.find((item) => item.id === product.id && item.isUserProduct === isUserProduct)

    if (existingItem) {
      existingItem.quantity += 1
    } else {
      this.items.push({
        ...product,
        quantity: 1,
        isUserProduct,
      })
    }

    this.save()
    this.updateCartCount()
    this.showNotification("تمت إضافة المنتج إلى السلة")
  }

  removeItem(productId, isUserProduct) {
    this.items = this.items.filter((item) => !(item.id === productId && item.isUserProduct === isUserProduct))
    this.save()
    this.updateCartCount()
    this.loadCartItems()
  }

  updateQuantity(productId, isUserProduct, quantity) {
    const item = this.items.find((item) => item.id === productId && item.isUserProduct === isUserProduct)
    if (item) {
      item.quantity = Math.max(1, quantity)
      this.save()
      this.loadCartItems()
    }
  }

  save() {
    localStorage.setItem("cart", JSON.stringify(this.items))
  }

  updateCartCount() {
    const count = this.items.reduce((sum, item) => sum + item.quantity, 0)
    const badges = document.querySelectorAll(".cart-badge, #cartCount")
    badges.forEach((badge) => {
      badge.textContent = count
    })
  }

  getTotal() {
    return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  }

  clear() {
    this.items = []
    this.appliedCoupon = null
    this.save()
    this.updateCartCount()
  }

  loadCartItems() {
    const container = document.getElementById("cartItemsContainer")
    if (!container) return

    if (this.items.length === 0) {
      container.innerHTML = `
                <div style="text-align: center; padding: 60px 20px;">
                    <i class="fas fa-shopping-cart" style="font-size: 64px; color: var(--gray-dark); margin-bottom: 16px;"></i>
                    <h3 style="color: var(--text-light); margin-bottom: 24px;">سلة التسوق فارغة</h3>
                    <a href="our-products.html" class="btn-cta">
                        <i class="fas fa-shopping-bag"></i>
                        <span>تسوق الآن</span>
                    </a>
                </div>
            `
      document.getElementById("cartSubtotal").textContent = "0 دينار"
      document.getElementById("cartTotal").textContent = "0 دينار"
      document.getElementById("cartDiscount").textContent = "0 دينار"
      document.getElementById("appliedCouponBadge").style.display = "none"
      return
    }

    container.innerHTML = this.items
      .map(
        (item) => `
            <div class="cart-item">
                <img src="${item.image_url || "/placeholder.svg?height=120&width=120"}" alt="${item.name_ar}" class="cart-item-image">
                <div class="cart-item-info">
                    <h3>${item.name_ar}</h3>
                    <div class="cart-item-price">${item.price} دينار</div>
                    <div class="cart-item-quantity">
                        <button class="qty-btn" onclick="cart.updateQuantity(${item.id}, ${item.isUserProduct}, ${item.quantity - 1})">
                            <i class="fas fa-minus"></i>
                        </button>
                        <input type="number" class="qty-input" value="${item.quantity}" min="1" readonly>
                        <button class="qty-btn" onclick="cart.updateQuantity(${item.id}, ${item.isUserProduct}, ${item.quantity + 1})">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
                <button class="cart-item-remove" onclick="cart.removeItem(${item.id}, ${item.isUserProduct})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `,
      )
      .join("")

    this.updateCartSummary()
  }

  applyCoupon(code) {
    const coupons = JSON.parse(localStorage.getItem("discountCoupons") || "[]")
    const coupon = coupons.find((c) => c.code === code && c.is_active)

    if (!coupon) {
      this.showNotification("كود الخصم غير صحيح", "error")
      return false
    }

    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
      this.showNotification("كود الخصم منتهي الصلاحية", "error")
      return false
    }

    if (coupon.max_uses && coupon.current_uses >= coupon.max_uses) {
      this.showNotification("تم استخدام كود الخصم بالكامل", "error")
      return false
    }

    this.appliedCoupon = coupon
    this.updateCartSummary()
    this.showNotification("تم تطبيق كود الخصم بنجاح", "success")
    return true
  }

  removeCoupon() {
    this.appliedCoupon = null
    this.updateCartSummary()
    this.showNotification("تم إزالة كود الخصم")
  }

  getDiscount() {
    if (!this.appliedCoupon) return 0

    const subtotal = this.getTotal()
    if (this.appliedCoupon.discount_percentage) {
      return (subtotal * this.appliedCoupon.discount_percentage) / 100
    }

    return this.appliedCoupon.discount_amount || 0
  }

  getFinalTotal() {
    return Math.max(0, this.getTotal() - this.getDiscount())
  }

  updateCartSummary() {
    const subtotal = this.getTotal()
    const discount = this.getDiscount()
    const total = this.getFinalTotal()

    const subtotalEl = document.getElementById("cartSubtotal")
    const discountEl = document.getElementById("cartDiscount")
    const totalEl = document.getElementById("cartTotal")

    if (subtotalEl) subtotalEl.textContent = `${subtotal.toFixed(2)} د.أ`
    if (discountEl) {
      discountEl.textContent = discount > 0 ? `-${discount.toFixed(2)} د.أ` : "0 د.أ"
      discountEl.parentElement.style.display = discount > 0 ? "flex" : "none"
    }
    if (totalEl) totalEl.textContent = `${total.toFixed(2)} د.أ`

    if (this.appliedCoupon && document.getElementById("appliedCouponCode")) {
      document.getElementById("appliedCouponCode").textContent = this.appliedCoupon.code
      document.getElementById("appliedCouponBadge").style.display = "flex"
    }
  }

  showNotification(message, type = "success") {
    const notification = document.createElement("div")
    notification.className = "cart-notification"
    notification.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        `
    const bgColor = type === "error" ? "var(--danger)" : "var(--success)"
    notification.style.cssText = `
      position: fixed;
      top: 100px;
      right: 24px;
      background: ${bgColor};
      color: white;
      padding: 16px 24px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: var(--shadow-lg);
      z-index: 10000;
      animation: slideIn 0.3s ease;
    `
    document.body.appendChild(notification)
    setTimeout(() => {
      notification.remove()
    }, 3000)
  }
}

const cart = new ShoppingCart()

function proceedToCheckout() {
  if (cart.items.length === 0) {
    alert("سلة التسوق فارغة")
    return
  }

  const modal = document.getElementById("checkoutModal")
  modal.classList.add("active")
}

function closeCheckoutModal() {
  const modal = document.getElementById("checkoutModal")
  modal.classList.remove("active")
}

// Declare the auth variable before using it
const auth = {
  getCurrentUser: () => {
    // Mock implementation for demonstration purposes
    return {
      id: 1,
      name: "John Doe",
      email: "john.doe@example.com",
    }
  },
}

if (document.getElementById("checkoutForm")) {
  document.getElementById("checkoutForm").addEventListener("submit", async (e) => {
    e.preventDefault()

    const user = auth.getCurrentUser()
    if (!user) {
      alert("يجب تسجيل الدخول أولاً")
      return
    }

    const order = {
      id: Date.now(),
      user_id: user.id,
      user_name: user.name,
      user_email: user.email,
      items: cart.items,
      total_price: cart.getTotal(),
      governorate: document.getElementById("checkoutGovernorate").value,
      city: document.getElementById("checkoutCity").value,
      full_address: document.getElementById("checkoutAddress").value,
      phone: document.getElementById("checkoutPhone").value,
      notes: document.getElementById("checkoutNotes").value,
      status: "pending",
      created_at: new Date().toISOString(),
    }

    const orders = JSON.parse(localStorage.getItem("orders") || "[]")
    orders.push(order)
    localStorage.setItem("orders", JSON.stringify(orders))

    cart.clear()
    closeCheckoutModal()

    alert("تم إرسال طلبك بنجاح! سنتواصل معك قريباً")
    window.location.href = "profile.html"
  })
}

if (window.location.pathname.includes("cart.html")) {
  cart.loadCartItems()
}
