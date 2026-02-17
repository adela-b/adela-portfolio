const burger = document.getElementById("burger");
const mobileMenu = document.getElementById("mobileMenu");
const year = document.getElementById("year");

year.textContent = new Date().getFullYear();

function toggleMenu() {
  const isOpen = mobileMenu.classList.toggle("show");
  burger.setAttribute("aria-expanded", String(isOpen));
  mobileMenu.setAttribute("aria-hidden", String(!isOpen));
}

burger.addEventListener("click", toggleMenu);

// Close menu on click
mobileMenu.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => {
    mobileMenu.classList.remove("show");
    burger.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-hidden", "true");
  });
});
const themeToggle = document.getElementById("themeToggle");
const themeLabel = document.getElementById("themeLabel");

function setTheme(theme) {
  if (theme === "light") {
    document.body.setAttribute("data-theme", "light");
    themeLabel.textContent = "Light";
  } else {
    document.body.removeAttribute("data-theme");
    themeLabel.textContent = "Dark";
  }
  localStorage.setItem("theme", theme);
}

// Load saved theme
const savedTheme = localStorage.getItem("theme") || "dark";
setTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const current = localStorage.getItem("theme") || "dark";
  setTheme(current === "dark" ? "light" : "dark");
});
