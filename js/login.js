// Login Page Script

function showTab(tab) {
  const loginForm = document.getElementById("loginForm")
  const registerForm = document.getElementById("registerForm")
  const tabs = document.querySelectorAll(".tab-btn")

  if (tab === "login") {
    if (loginForm) loginForm.style.display = "block"
    if (registerForm) registerForm.style.display = "none"
    if (tabs[0]) tabs[0].classList.add("active")
    if (tabs[1]) tabs[1].classList.remove("active")
  } else {
    if (loginForm) loginForm.style.display = "none"
    if (registerForm) registerForm.style.display = "block"
    if (tabs[0]) tabs[0].classList.remove("active")
    if (tabs[1]) tabs[1].classList.add("active")
  }
}

function togglePassword(inputId) {
  const input = document.getElementById(inputId)
  const icon = input.parentElement.querySelector(".toggle-password i")

  if (input.type === "password") {
    input.type = "text"
    icon.classList.remove("fa-eye")
    icon.classList.add("fa-eye-slash")
  } else {
    input.type = "password"
    icon.classList.remove("fa-eye-slash")
    icon.classList.add("fa-eye")
  }
}

// Wait for DOM to be ready
document.addEventListener("DOMContentLoaded", () => {
  // Login Form
  const loginForm = document.getElementById("loginForm")
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault()

      const email = document.getElementById("loginEmail").value
      const password = document.getElementById("loginPassword").value
      const errorDiv = document.getElementById("loginError")

      const result = await window.auth.login(email, password)

      if (result.success) {
        if (email === "moatsmabdeen118@gmail.com") {
          window.location.href = "moatsmabdeen2008@!@!/dashboard.html"
        } else {
          window.location.href = "profile.html"
        }
      } else {
        if (errorDiv) {
          errorDiv.textContent = result.error
          errorDiv.style.display = "block"
          errorDiv.classList.add("show")
        }
      }
    })
  }

  // Register Form
  const registerForm = document.getElementById("registerForm")
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault()

      const name = document.getElementById("registerName").value
      const email = document.getElementById("registerEmail").value
      const phone = document.getElementById("registerPhone").value
      const password = document.getElementById("registerPassword").value
      const confirmPassword = document.getElementById("registerConfirmPassword").value
      const errorDiv = document.getElementById("registerError")

      if (password !== confirmPassword) {
        if (errorDiv) {
          errorDiv.textContent = "كلمات المرور غير متطابقة"
          errorDiv.style.display = "block"
          errorDiv.classList.add("show")
        }
        return
      }

      if (password.length < 6) {
        if (errorDiv) {
          errorDiv.textContent = "كلمة المرور يجب أن تكون 6 أحرف على الأقل"
          errorDiv.style.display = "block"
          errorDiv.classList.add("show")
        }
        return
      }

      const result = await window.auth.register(name, email, phone, password)

      if (result.success) {
        alert("تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول")
        showTab("login")
      } else {
        if (errorDiv) {
          errorDiv.textContent = result.error
          errorDiv.style.display = "block"
          errorDiv.classList.add("show")
        }
      }
    })
  }
})
