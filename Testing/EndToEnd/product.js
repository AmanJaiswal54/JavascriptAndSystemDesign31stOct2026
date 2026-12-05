const DETAIL_API_BASE = "https://dummyjson.com/products";

function getProductIdFromLocation(search = window.location.search) {
  const params = new URLSearchParams(search);
  const rawId = params.get("id");
  return rawId ? rawId.trim() : "";
}

function renderProductDetail(product, doc = document) {
  const container = doc.getElementById("product-detail");
  const statusEl = doc.getElementById("status-message");
  const breadcrumbEl = doc.getElementById("breadcrumb-category");

  if (!container) return;
  container.innerHTML = "";

  if (!product) {
    if (statusEl) {
      statusEl.textContent = "Product not found.";
      statusEl.classList.add("error");
      statusEl.style.display = "block";
    }
    return;
  }

  if (statusEl) {
    statusEl.style.display = "none";
  }
  if (breadcrumbEl) {
    breadcrumbEl.textContent = `Category: ${product.category || "General"}`;
    doc.title = `${product.title} - Product Details`;
  }

  const imgWrap = doc.createElement("div");
  imgWrap.className = "detail-image-wrap";

  const img = doc.createElement("img");
  img.src = product.thumbnail || (Array.isArray(product.images) ? product.images[0] : "");
  img.alt = product.title;
  imgWrap.appendChild(img);

  const info = doc.createElement("div");
  info.className = "detail-info";

  const category = doc.createElement("span");
  category.className = "card-category";
  category.textContent = product.category;

  const title = doc.createElement("h2");
  title.className = "detail-title";
  title.textContent = product.title;

  const desc = doc.createElement("p");
  desc.className = "detail-desc";
  desc.textContent = product.description;

  const meta = doc.createElement("div");
  meta.className = "detail-meta";

  const price = doc.createElement("span");
  price.className = "card-price";
  price.textContent = `$${Number(product.price).toFixed(2)}`;

  const rating = doc.createElement("span");
  rating.className = "card-rating";
  rating.textContent = `★ ${Number(product.rating).toFixed(1)}`;

  const stock = doc.createElement("span");
  stock.className = "detail-stock";
  stock.textContent = `Stock: ${product.stock ?? "N/A"}`;

  meta.append(price, rating, stock);
  info.append(category, title, desc, meta);
  container.append(imgWrap, info);
}

async function loadProductDetails(doc = document, search = window.location.search) {
  const statusEl = doc.getElementById("status-message");
  const breadcrumbEl = doc.getElementById("breadcrumb-category");
  const productId = getProductIdFromLocation(search);

  if (!productId) {
    if (breadcrumbEl) breadcrumbEl.textContent = "Missing product ID";
    if (statusEl) {
      statusEl.textContent = "No product selected.";
      statusEl.classList.add("error");
      statusEl.style.display = "block";
    }
    return null;
  }

  try {
    const response = await fetch(`${DETAIL_API_BASE}/${encodeURIComponent(productId)}`);
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }
    const product = await response.json();
    renderProductDetail(product, doc);
    return product;
  } catch (error) {
    if (breadcrumbEl) breadcrumbEl.textContent = "Error loading product";
    if (statusEl) {
      statusEl.textContent = `Could not load product details: ${error.message}`;
      statusEl.classList.add("error");
      statusEl.style.display = "block";
    }
    return null;
  }
}

if (typeof document !== "undefined" && document.getElementById("product-detail")) {
  loadProductDetails();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    getProductIdFromLocation,
    renderProductDetail,
    loadProductDetails,
  };
}