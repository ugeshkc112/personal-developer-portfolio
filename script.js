function getSavedTheme() {
  try {
    return localStorage.getItem("portfolio-theme");
  } catch {
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch {
    // The selected theme still applies for the current page session.
  }
}

// Restore the saved theme before the page finishes rendering.
document.documentElement.dataset.theme =
  getSavedTheme() ||
  (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

const themeToggle = document.querySelector(".theme-toggle");
const themeIcon = document.querySelector(".theme-icon");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const modal = document.querySelector("#project-modal");
const modalTitle = document.querySelector("#modal-title");
const modalDescription = document.querySelector("#modal-description");
const modalTech = document.querySelector("#modal-tech");
const modalGithub = document.querySelector("#modal-github");
let previouslyFocusedElement = null;

function updateThemeControl() {
  const isDark = document.documentElement.dataset.theme === "dark";
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
  themeIcon.textContent = isDark ? "◑" : "◐";

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute("content", isDark ? "#171916" : "#f3f1eb");
}

updateThemeControl();

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = nextTheme;
  saveTheme(nextTheme);
  updateThemeControl();
});

// Mobile navigation state.
function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navLinks.classList.remove("open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
  navLinks.classList.toggle("open", !isOpen);
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

// Populate and open the project details popup.
function openModal(button) {
  previouslyFocusedElement = document.activeElement;
  modalTitle.textContent = button.dataset.title;
  modalDescription.textContent = button.dataset.description;
  modalTech.textContent = button.dataset.tech;

  modalGithub.href = button.dataset.github || "#";
  modalGithub.hidden = !button.dataset.github || button.dataset.github === "#";

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  document.querySelector(".modal-close").focus();
}

function closeModal() {
  if (!modal.classList.contains("open")) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  if (previouslyFocusedElement) previouslyFocusedElement.focus();
}

document.querySelectorAll(".project-button").forEach((button) => {
  button.addEventListener("click", () => openModal(button));
});

document.querySelectorAll("[data-modal-close]").forEach((element) => {
  element.addEventListener("click", closeModal);
});

// Close with Escape and keep keyboard focus inside the open modal.
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
    closeMenu();
  }

  if (event.key === "Tab" && modal.classList.contains("open")) {
    const focusable = Array.from(modal.querySelectorAll("button, a[href]:not([hidden])"));
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth >= 768) closeMenu();
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
