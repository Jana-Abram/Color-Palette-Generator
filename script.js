/* =============================================
   CONSTANTS
   ============================================= */
const PALETTE_SIZE = 5;
const STORAGE_KEYS = {
  solid: "favoritePalettes",
  gradient: "favoriteGradients",
};

/* =============================================
   DOM ELEMENTS — SOLID COLORS
   ============================================= */
const generateBtn = document.getElementById("generate-btn");
const saveBtn = document.getElementById("save-btn");
const paletteContainer = document.querySelector(".palette-container");
const favoritesList = document.getElementById("favorites-list");

/* =============================================
   DOM ELEMENTS — GRADIENTS
   ============================================= */
const generateGradientBtn = document.getElementById("generate-gradient-btn");
const saveGradientBtn = document.getElementById("save-gradient-btn");
const gradientContainer = document.querySelector(".gradient-palette-container");
const gradientFavoritesList = document.getElementById("gradient-favorites-list");

/* =============================================
   DOM ELEMENTS — TABS
   ============================================= */
const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");

/* =============================================
   STATE
   ============================================= */
let currentPalette = [];
let currentGradients = [];

/* =============================================
   INITIALIZATION
   ============================================= */
function init() {
  // Solid colors
  generateBtn.addEventListener("click", generatePalette);
  saveBtn.addEventListener("click", savePalette);
  setupCopyHandler(paletteContainer, {
    previewClass: "color",
    valueClass: "hex-value",
  });

  // Gradients
  generateGradientBtn.addEventListener("click", generateGradientPalette);
  saveGradientBtn.addEventListener("click", saveGradientPalette);
  setupCopyHandler(gradientContainer, {
    previewClass: "gradient",
    valueClass: "gradient-value",
  });

  // Tabs
  initTabs();

  // Load saved palettes on page load
  loadFavorites();
  loadGradientFavorites();
}

/* =============================================
   TABS
   ============================================= */
function initTabs() {
  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetTab = button.dataset.tab;

      tabButtons.forEach((btn) => btn.classList.remove("active"));
      tabContents.forEach((content) => content.classList.remove("active"));

      button.classList.add("active");
      document.getElementById(targetTab).classList.add("active");
    });
  });
}

/* =============================================
   SOLID COLORS — GENERATE & DISPLAY
   ============================================= */
function generatePalette() {
  const colors = Array.from({ length: PALETTE_SIZE }, generateRandomColor);
  updatePaletteDisplay(colors);
}

function updatePaletteDisplay(colors) {
  currentPalette = colors;

  document.querySelectorAll(".color-box").forEach((box, index) => {
    const color = colors[index];
    box.querySelector(".color").style.backgroundColor = color;
    box.querySelector(".hex-value").textContent = color;
  });
}

/* =============================================
   SOLID COLORS — SAVE & FAVORITES
   ============================================= */
function savePalette() {
  if (currentPalette.length === 0) return;

  const favorites = getFavorites(STORAGE_KEYS.solid);
  favorites.push([...currentPalette]);
  setFavorites(STORAGE_KEYS.solid, favorites);
  loadFavorites();
}

function loadFavorites() {
  renderFavorites({
    listElement: favoritesList,
    storageKey: STORAGE_KEYS.solid,
    paletteClass: "favorite-palette",
    itemClass: "favorite-color",
    deleteClass: "delete-palette",
    onDelete: deletePalette,
    applyStyle: (el, value) => {
      el.style.backgroundColor = value;
    },
  });
}

function deletePalette(index) {
  removeFavorite(STORAGE_KEYS.solid, index, loadFavorites);
}

/* =============================================
   GRADIENTS — GENERATE & DISPLAY
   ============================================= */
function generateGradientPalette() {
  const gradients = Array.from({ length: PALETTE_SIZE }, generateRandomGradient);
  updateGradientDisplay(gradients);
}

function generateRandomGradient() {
  const color1 = generateRandomColor();
  const color2 = generateRandomColor();
  return `linear-gradient(90deg, ${color1}, ${color2})`;
}

function updateGradientDisplay(gradients) {
  currentGradients = gradients;

  document.querySelectorAll(".gradient-box").forEach((box, index) => {
    const gradient = gradients[index];
    box.querySelector(".gradient").style.background = gradient;
    box.querySelector(".gradient-value").textContent = gradient;
  });
}

/* =============================================
   GRADIENTS — SAVE & FAVORITES
   ============================================= */
function saveGradientPalette() {
  if (currentGradients.length === 0) return;

  const favorites = getFavorites(STORAGE_KEYS.gradient);
  favorites.push([...currentGradients]);
  setFavorites(STORAGE_KEYS.gradient, favorites);
  loadGradientFavorites();
}

function loadGradientFavorites() {
  renderFavorites({
    listElement: gradientFavoritesList,
    storageKey: STORAGE_KEYS.gradient,
    paletteClass: "favorite-gradient-palette",
    itemClass: "favorite-gradient",
    deleteClass: "delete-gradient-palette",
    onDelete: deleteGradientPalette,
    applyStyle: (el, value) => {
      el.style.background = value;
    },
  });
}

function deleteGradientPalette(index) {
  removeFavorite(STORAGE_KEYS.gradient, index, loadGradientFavorites);
}

/* =============================================
   SHARED HELPERS — LOCAL STORAGE
   ============================================= */
function getFavorites(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function setFavorites(key, favorites) {
  localStorage.setItem(key, JSON.stringify(favorites));
}

function removeFavorite(key, index, reloadFn) {
  const favorites = getFavorites(key);
  favorites.splice(index, 1);
  setFavorites(key, favorites);
  reloadFn();
}

/* =============================================
   SHARED HELPERS — RENDER FAVORITES
   ============================================= */
function renderFavorites({ listElement, storageKey, paletteClass, itemClass, deleteClass, onDelete, applyStyle }) {
  listElement.innerHTML = "";
  const favorites = getFavorites(storageKey);

  favorites.forEach((palette, index) => {
    const paletteDiv = document.createElement("div");
    paletteDiv.classList.add(paletteClass);

    palette.forEach((value) => {
      const itemDiv = document.createElement("div");
      itemDiv.classList.add(itemClass);
      applyStyle(itemDiv, value);
      paletteDiv.appendChild(itemDiv);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = "✖";
    deleteBtn.classList.add(deleteClass);
    deleteBtn.addEventListener("click", () => onDelete(index));
    paletteDiv.appendChild(deleteBtn);

    listElement.appendChild(paletteDiv);
  });
}

/* =============================================
   SHARED HELPERS — COPY TO CLIPBOARD
   ============================================= */
function setupCopyHandler(container, { previewClass, valueClass }) {
  container.addEventListener("click", (e) => {
    if (e.target.classList.contains("copy-btn")) {
      const value = e.target.previousElementSibling.textContent;
      copyToClipboard(value, e.target);
    } else if (e.target.classList.contains(previewClass)) {
      const infoBar = e.target.nextElementSibling;
      const value = infoBar.querySelector(`.${valueClass}`).textContent;
      const copyBtn = infoBar.querySelector(".copy-btn");
      copyToClipboard(value, copyBtn);
    }
  });
}

function copyToClipboard(text, element) {
  navigator.clipboard
    .writeText(text)
    .then(() => showCopySuccess(element))
    .catch((err) => console.error("Copy failed:", err));
}

function showCopySuccess(element) {
  element.classList.remove("far", "fa-copy");
  element.classList.add("fas", "fa-check");
  element.style.color = "#48bb78";

  setTimeout(() => {
    element.classList.remove("fas", "fa-check");
    element.classList.add("far", "fa-copy");
    element.style.color = "";
  }, 1500);
}

/* =============================================
   SHARED HELPERS — COLOR GENERATION
   ============================================= */
function generateRandomColor() {
  const letters = "0123456789ABCDEF";
  let color = "#";

  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }

  return color;
}

/* =============================================
   START APP
   ============================================= */
init();