/**
 * @jest-environment jsdom
 */
const fs = require("fs");
const path = require("path");

// Load index.html directly instead of writing manual HTML mocks
document.body.innerHTML = fs.readFileSync(
  path.resolve(__dirname, "../index.html"),
  "utf8"
);

// Mock global fetch before importing app.js (which calls loadProducts on load)
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () =>
      Promise.resolve({
        products: [
          {
            id: 1,
            title: "Phone",
            category: "tech",
            description: "Smart phone",
            price: 500,
            rating: 4.5,
            thumbnail: "phone.jpg",
          },
          {
            id: 2,
            title: "Laptop",
            category: "tech",
            description: "Work laptop",
            price: 1200,
            rating: 4.8,
            thumbnail: "laptop.jpg",
          },
        ],
      }),
  })
);

const { getSortedProducts, renderProducts, loadProducts } = require("../app");

describe("appJS unit tests", () => {
  test("getSortedProducts returns an array", () => {
    const result = getSortedProducts();
    expect(Array.isArray(result)).toBe(true);
  });

  test("renderProducts renders product cards and updates product count", () => {
    const sampleProducts = [
      {
        title: "Watch",
        category: "accessories",
        description: "Analog watch",
        price: 150,
        rating: 4.2,
        thumbnail: "watch.jpg",
      },
    ];

    renderProducts(sampleProducts);

    const cards = document.querySelectorAll(".card");
    expect(cards.length).toBe(1);
    expect(document.getElementById("product-count").textContent).toBe(
      "Showing 1 products"
    );
  });

  test("renderProducts shows empty message when given an empty list", () => {
    renderProducts([]);

    expect(document.getElementById("status-message").textContent).toBe(
      "No products available."
    );
  });

  test("loadProducts fetches data and renders cards", async () => {
    await loadProducts();

    const cards = document.querySelectorAll(".card");
    expect(cards.length).toBe(2);
    expect(document.querySelector(".card-title").textContent).toBe("Phone");
  });
});