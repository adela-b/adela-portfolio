const burger = document.getElementById("burger");
const mobileMenu = document.getElementById("mobileMenu");
const year = document.getElementById("year");

year.textContent = new Date().getFullYear();

function setMenu(open) {
  mobileMenu.classList.toggle("show", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  burger.setAttribute("aria-controls", "mobileMenu");
  mobileMenu.setAttribute("aria-hidden", String(!open));
  mobileMenu.inert = !open;
}
setMenu(false);
burger.addEventListener("click", () => setMenu(!mobileMenu.classList.contains("show")));
mobileMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("pointerdown", event => {
  if (mobileMenu.classList.contains("show") && !mobileMenu.contains(event.target) && !burger.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && mobileMenu.classList.contains("show")) {
    setMenu(false); burger.focus();
  }
});
matchMedia("(min-width:961px)").addEventListener("change", event => {if(event.matches) setMenu(false);});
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
