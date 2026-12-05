const http = require("http");
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const puppeteer = require("puppeteer");

const MIME_TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
};

function startServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = req.url.split("?")[0];
      const filePath = path.join(rootDir, urlPath === "/" ? "index.html" : urlPath);
      const ext = path.extname(filePath);

      fs.readFile(filePath, (err, content) => {
        if (err) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "text/plain" });
        res.end(content);
      });
    });

    server.listen(0, "127.0.0.1", () => {
      resolve({ server, port: server.address().port });
    });
  });
}

(async () => {
  const { server, port } = await startServer(__dirname);
  const browser = await puppeteer.launch({
    headless: false,
    slowMo: 200,
    defaultViewport: null,
  });

  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "networkidle0" });

    // 1. Verify products render
    await page.waitForSelector(".card");
    const cardCount = await page.$$eval(".card", (cards) => cards.length);
    assert.ok(cardCount > 1, "Expected at least two product cards to render");

    // 2. Verify sorting dropdown works
    await page.click("#sort-trigger");
    await page.click('[data-sort="price-asc"]');
    const prices = await page.$$eval(".card-price", (els) =>
      els.map((el) => parseFloat(el.textContent.replace("$", "")))
    );
    const sorted = [...prices].sort((a, b) => a - b);
    assert.deepStrictEqual(prices, sorted, "Expected products to be sorted by ascending price");

    // 3. Navigate to first product details page
    await Promise.all([
      page.waitForNavigation({ waitUntil: "networkidle0" }),
      page.click(".card:nth-child(1)"),
    ]);
    await page.waitForSelector(".detail-title");
    const firstDetailTitle = await page.$eval(".detail-title", (el) => el.textContent.trim());
    assert.ok(firstDetailTitle.length > 0, "Expected first product detail title to render");

    // 4. Click "Back to Dashboard" and verify return to storefront
    await Promise.all([
      page.waitForNavigation({ waitUntil: "networkidle0" }),
      page.click("#back-link"),
    ]);
    await page.waitForSelector(".card");

    // 5. Select another product (second card) and verify details page updates
    const secondCardTitle = await page.$eval(".card:nth-child(2) .card-title", (el) =>
      el.textContent.trim()
    );
    await Promise.all([
      page.waitForNavigation({ waitUntil: "networkidle0" }),
      page.click(".card:nth-child(2)"),
    ]);
    await page.waitForSelector(".detail-title");
    const secondDetailTitle = await page.$eval(".detail-title", (el) => el.textContent.trim());

    assert.strictEqual(
      secondDetailTitle,
      secondCardTitle,
      "Expected second product detail title to match the selected card"
    );
    assert.notStrictEqual(
      secondDetailTitle,
      firstDetailTitle,
      "Expected second product to be different from the first product"
    );

    console.log("All Puppeteer E2E tests passed!");
  } finally {
    await browser.close();
    server.close();
  }
})();