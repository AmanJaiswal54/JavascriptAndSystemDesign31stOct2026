const mockProducts = [
  {
    id: 1,
    title: "Wireless Mouse",
    category: "electronics",
    description: "Ergonomic wireless mouse with USB receiver",
    price: 29.99,
    rating: 4.5,
    thumbnail: "https://example.com/mouse.jpg",
  },
  {
    id: 2,
    title: "Mechanical Keyboard",
    category: "electronics",
    description: "Compact tactile mechanical keyboard",
    price: 89.5,
    rating: 4.9,
    thumbnail: "https://example.com/keyboard.jpg",
  },
  {
    id: 3,
    title: "Desk Lamp",
    category: "home-decoration",
    description: "Adjustable LED lamp with warm and cool modes",
    price: 19.0,
    rating: 4.1,
    thumbnail: "https://example.com/lamp.jpg",
  },
];

function mountDashboardHTML() {
  document.body.innerHTML = `
    <header class="topbar">
      <div class="container topbar-inner">
        <div>
          <h1>Storefront Dashboard</h1>
          <p class="subtitle" id="product-count">Loading products...</p>
        </div>

        <div class="controls">
          <div class="sort-dropdown" id="sort-dropdown">
            <button
              type="button"
              class="sort-trigger"
              id="sort-trigger"
              aria-haspopup="listbox"
              aria-expanded="false"
            >
              <span id="sort-label">Sort: Featured</span>
              <span class="chevron" aria-hidden="true">▾</span>
            </button>

            <ul class="sort-menu" id="sort-menu" role="listbox" aria-label="Sort products">
              <li role="option" aria-selected="false">
                <button type="button" class="sort-option" data-sort="price-asc">
                  Price: Low to High
                </button>
              </li>
              <li role="option" aria-selected="false">
                <button type="button" class="sort-option" data-sort="price-desc">
                  Price: High to Low
                </button>
              </li>
              <li role="option" aria-selected="false">
                <button type="button" class="sort-option" data-sort="rating-desc">
                  Top Rated
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </header>

    <main class="container main-content">
      <div id="status-message" class="status-message" role="status">
        Fetching products from DummyJSON...
      </div>

      <section id="product-grid" class="product-grid" aria-live="polite"></section>
    </main>
  `;
}

describe("E-Commerce Dashboard (script.js)", () => {
  let dashboard;

  beforeEach(() => {
    jest.resetModules();
    mountDashboardHTML();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ products: [] }),
    });
    dashboard = require("../app");
    global.fetch.mockReset();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("fetches and renders product cards with formatted price and rating", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ products: mockProducts }),
    });

    await dashboard.loadProducts();

    const cards = document.querySelectorAll("#product-grid .card");
    expect(cards).toHaveLength(3);
    expect(document.getElementById("product-count").textContent).toBe("Showing 3 products");
    expect(document.getElementById("status-message").style.display).toBe("none");

    const firstCard = cards[0];
    expect(firstCard.querySelector("img").src).toBe("https://example.com/mouse.jpg");
    expect(firstCard.querySelector("img").alt).toBe("Wireless Mouse");
    expect(firstCard.querySelector(".card-category").textContent).toBe("electronics");
    expect(firstCard.querySelector(".card-title").textContent).toBe("Wireless Mouse");
    expect(firstCard.querySelector(".card-desc").textContent).toBe(
      "Ergonomic wireless mouse with USB receiver"
    );
    expect(firstCard.querySelector(".card-price").textContent).toBe("$29.99");
    expect(firstCard.querySelector(".card-rating").textContent).toBe("★ 4.5");
  });

  test("shows error message when fetch returns non-OK HTTP status", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
    });

    await dashboard.loadProducts();

    const statusEl = document.getElementById("status-message");
    expect(statusEl.textContent).toBe("Could not load products: HTTP error 404");
    expect(statusEl.classList.contains("error")).toBe(true);
    expect(document.getElementById("product-count").textContent).toBe("Failed to load products");
  });

  test("shows error message when fetch rejects", async () => {
    global.fetch.mockRejectedValueOnce(new Error("Failed to fetch"));

    await dashboard.loadProducts();

    const statusEl = document.getElementById("status-message");
    expect(statusEl.textContent).toBe("Could not load products: Failed to fetch");
    expect(statusEl.classList.contains("error")).toBe(true);
    expect(document.getElementById("product-count").textContent).toBe("Failed to load products");
  });

  test("toggles dropdown on trigger click and closes on outside click or Escape", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ products: mockProducts }),
    });
    await dashboard.loadProducts();

    const dropdown = document.getElementById("sort-dropdown");
    const trigger = document.getElementById("sort-trigger");

    trigger.click();
    expect(dropdown.classList.contains("open")).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    document.body.click();
    expect(dropdown.classList.contains("open")).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    trigger.click();
    expect(dropdown.classList.contains("open")).toBe(true);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(dropdown.classList.contains("open")).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  test("sorts by Price: Low to High and updates active/aria-selected state", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ products: mockProducts }),
    });
    await dashboard.loadProducts();

    const ascBtn = document.querySelector('[data-sort="price-asc"]');
    ascBtn.click();

    const titles = [...document.querySelectorAll("#product-grid .card-title")].map(
      (el) => el.textContent
    );
    expect(titles).toEqual(["Desk Lamp", "Wireless Mouse", "Mechanical Keyboard"]);
    expect(document.getElementById("sort-label").textContent).toBe("Sort: Price: Low to High");
    expect(ascBtn.classList.contains("active")).toBe(true);
    expect(ascBtn.parentElement.getAttribute("aria-selected")).toBe("true");
    expect(document.getElementById("sort-dropdown").classList.contains("open")).toBe(false);
  });

  test("sorts by Price: High to Low", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ products: mockProducts }),
    });
    await dashboard.loadProducts();

    document.querySelector('[data-sort="price-desc"]').click();

    const titles = [...document.querySelectorAll("#product-grid .card-title")].map(
      (el) => el.textContent
    );
    expect(titles).toEqual(["Mechanical Keyboard", "Wireless Mouse", "Desk Lamp"]);
    expect(document.getElementById("sort-label").textContent).toBe("Sort: Price: High to Low");
  });

  test("sorts by Top Rated", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ products: mockProducts }),
    });
    await dashboard.loadProducts();

    document.querySelector('[data-sort="rating-desc"]').click();

    const titles = [...document.querySelectorAll("#product-grid .card-title")].map(
      (el) => el.textContent
    );
    expect(titles).toEqual(["Mechanical Keyboard", "Wireless Mouse", "Desk Lamp"]);
    expect(document.getElementById("sort-label").textContent).toBe("Sort: Top Rated");
  });

  test("displays empty state when renderProducts receives an empty array", () => {
    dashboard.renderProducts([]);

    const statusEl = document.getElementById("status-message");
    expect(statusEl.textContent).toBe("No products available.");
    expect(statusEl.style.display).toBe("block");
    expect(document.querySelectorAll("#product-grid .card")).toHaveLength(0);
  });

  test("getSortedProducts returns products in default fetch order without mutating source", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ products: mockProducts }),
    });
    await dashboard.loadProducts();

    const firstCall = dashboard.getSortedProducts();
    const secondCall = dashboard.getSortedProducts();

    expect(firstCall.map((p) => p.id)).toEqual([1, 2, 3]);
    expect(firstCall).not.toBe(secondCall);
  });

  test("getSortedProducts sorts ascending by price without mutating original order", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ products: mockProducts }),
    });
    await dashboard.loadProducts();

    document.querySelector('[data-sort="price-asc"]').click();
    const sorted = dashboard.getSortedProducts();

    expect(sorted.map((p) => p.title)).toEqual([
      "Desk Lamp",
      "Wireless Mouse",
      "Mechanical Keyboard",
    ]);
    expect(sorted.map((p) => p.price)).toEqual([19.0, 29.99, 89.5]);
  });

  test("getSortedProducts sorts descending by price", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ products: mockProducts }),
    });
    await dashboard.loadProducts();

    document.querySelector('[data-sort="price-desc"]').click();
    const sorted = dashboard.getSortedProducts();

    expect(sorted.map((p) => p.title)).toEqual([
      "Mechanical Keyboard",
      "Wireless Mouse",
      "Desk Lamp",
    ]);
    expect(sorted.map((p) => p.price)).toEqual([89.5, 29.99, 19.0]);
  });

  test("getSortedProducts sorts descending by rating", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ products: mockProducts }),
    });
    await dashboard.loadProducts();

    document.querySelector('[data-sort="rating-desc"]').click();
    const sorted = dashboard.getSortedProducts();

    expect(sorted.map((p) => p.title)).toEqual([
      "Mechanical Keyboard",
      "Wireless Mouse",
      "Desk Lamp",
    ]);
    expect(sorted.map((p) => p.rating)).toEqual([4.9, 4.5, 4.1]);
  });

  test("getSortedProducts returns an empty array before products are loaded", () => {
    expect(dashboard.getSortedProducts()).toEqual([]);
  });
});