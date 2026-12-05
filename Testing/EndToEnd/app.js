const API_URL = "https://dummyjson.com/products?limit=30";

const productGrid = document.getElementById("product-grid");
const statusMessage = document.getElementById("status-message");
const productCount = document.getElementById("product-count");

const sortDropdown = document.getElementById("sort-dropdown");
const sortTrigger = document.getElementById("sort-trigger");
const sortLabel = document.getElementById("sort-label");
const sortOptions = document.querySelectorAll(".sort-option");

let products = [];
let currentSort = "default";

function setDropdownOpen(isOpen) {
  sortDropdown.classList.toggle("open", isOpen);
  sortTrigger.setAttribute("aria-expanded", String(isOpen));
}

sortTrigger.addEventListener("click", (event) => {
  event.stopPropagation();
  const isOpen = !sortDropdown.classList.contains("open");
  setDropdownOpen(isOpen);
});

document.addEventListener("click", (event) => {
  if (!sortDropdown.contains(event.target)) {
    setDropdownOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setDropdownOpen(false);
  }
});

sortOptions.forEach((option) => {
  option.addEventListener("click", () => {
    const sortType = option.dataset.sort;
    currentSort = sortType;

    sortOptions.forEach((btn) => {
      const isSelected = btn === option;
      btn.classList.toggle("active", isSelected);
      btn.parentElement.setAttribute("aria-selected", String(isSelected));
    });

    sortLabel.textContent = `Sort: ${option.textContent.trim()}`;
    setDropdownOpen(false);
    renderProducts(getSortedProducts());
  });
});

function getSortedProducts() {
  const copy = [...products];

  switch (currentSort) {
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "rating-desc":
      return copy.sort((a, b) => b.rating - a.rating);
    default:
      return copy;
  }
}

function renderProducts(items) {
  productGrid.innerHTML = "";

  if (!items.length) {
    statusMessage.textContent = "No products available.";
    statusMessage.style.display = "block";
    return;
  }

  statusMessage.style.display = "none";
  productCount.textContent = `Showing ${items.length} products`;

  const fragment = document.createDocumentFragment();

  items.forEach((product) => {
    const card = document.createElement("article");
    card.className = "card";
    card.setAttribute("role", "button");
    card.tabIndex = 0;
    card.dataset.id = String(product.id);
    card.setAttribute("aria-label", `View details for ${product.title}`);

    const goToDetails = () => {
      window.location.href = `product.html?id=${encodeURIComponent(product.id)}`;
    };

    card.addEventListener("click", goToDetails);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        goToDetails();
      }
    });

    const imgWrap = document.createElement("div");
    imgWrap.className = "card-image-wrap";

    const img = document.createElement("img");
    img.src = product.thumbnail;
    img.alt = product.title;
    img.loading = "lazy";
    imgWrap.appendChild(img);

    const body = document.createElement("div");
    body.className = "card-body";

    const category = document.createElement("span");
    category.className = "card-category";
    category.textContent = product.category;

    const title = document.createElement("h2");
    title.className = "card-title";
    title.textContent = product.title;

    const desc = document.createElement("p");
    desc.className = "card-desc";
    desc.textContent = product.description;

    const footer = document.createElement("div");
    footer.className = "card-footer";

    const price = document.createElement("span");
    price.className = "card-price";
    price.textContent = `$${Number(product.price).toFixed(2)}`;

    const rating = document.createElement("span");
    rating.className = "card-rating";
    rating.textContent = `★ ${Number(product.rating).toFixed(1)}`;

    footer.append(price, rating);
    body.append(category, title, desc, footer);
    card.append(imgWrap, body);
    fragment.appendChild(card);
  });

  productGrid.appendChild(fragment);
}

async function loadProducts() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }
    const data = await response.json();
    products = Array.isArray(data.products) ? data.products : [];
    renderProducts(getSortedProducts());
  } catch (error) {
    productCount.textContent = "Failed to load products";
    statusMessage.textContent = `Could not load products: ${error.message}`;
    statusMessage.classList.add("error");
  }
}

loadProducts();