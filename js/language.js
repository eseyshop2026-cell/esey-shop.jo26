let currentLanguage = localStorage.getItem("language") || "ar"

function switchLanguage(lang) {
  currentLanguage = lang
  localStorage.setItem("language", lang)

  // Update HTML attributes
  document.documentElement.lang = lang
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"

  // Update button states
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.remove("active")
  })
  document.getElementById(`lang${lang.charAt(0).toUpperCase() + lang.slice(1)}`).classList.add("active")

  // Update all elements with language attributes
  document.querySelectorAll("[data-lang-ar]").forEach((el) => {
    const text = el.getAttribute(`data-lang-${lang}`)
    if (text) {
      el.textContent = text
    }
  })

  // Update placeholders
  const searchInput = document.getElementById("heroSearch")
  if (searchInput) {
    searchInput.placeholder = lang === "ar" ? "ابحث عن أي منتج..." : "Search for any product..."
  }
}

// Initialize language on page load
document.addEventListener("DOMContentLoaded", () => {
  switchLanguage(currentLanguage)
})
