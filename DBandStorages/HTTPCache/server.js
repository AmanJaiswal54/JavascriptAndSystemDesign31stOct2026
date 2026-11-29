const express = require('express');
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = 3000;

// Serve the HTML test runner
app.use(express.static(path.join(__dirname, 'public')));

// Sample CSS body
const sampleCss = `
  .styled-box {
    padding: 16px;
    background-color: #e0f2fe;
    border-left: 4px solid #0284c7;
    margin-top: 10px;
    font-weight: bold;
    color: #0369a1;
  }
`;

// Helper: Generates a distinct SVG image
function generateSvg(label) {
  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="220" height="70">
      <rect width="100%" height="100%" fill="#3b82f6"/>
      <text x="50%" y="50%" fill="#ffffff" font-size="14" font-family="sans-serif"
            alignment-baseline="middle" text-anchor="middle">
        ${label}
      </text>
    </svg>
  `);
}

// Fixed timestamp for Last-Modified testing (1 hour ago)
const fixedLastModified = new Date(Date.now() - 3600 * 1000).toUTCString();

// -------------------------------------------------------------
// 1. Cache-Control: max-age (Freshness check)
// -------------------------------------------------------------
app.get('/asset/max-age.css', (req, res) => {
  res.setHeader('Content-Type', 'text/css');
  res.setHeader('Cache-Control', 'public, max-age=30'); // Fresh for 30s
  res.send(sampleCss);
});

// -------------------------------------------------------------
// 2. Expires (Legacy HTTP/1.0 Header)
// -------------------------------------------------------------
app.get('/asset/expires-demo.svg', (req, res) => {
  const expiresAt = new Date(Date.now() + 20 * 1000).toUTCString(); // 20s from now
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Expires', expiresAt);
  res.send(generateSvg('Expires (20s)'));
});

// -------------------------------------------------------------
// 3. ETag / If-None-Match (Conditional Revalidation)
// -------------------------------------------------------------
app.get('/asset/etag-demo.svg', (req, res) => {
  const content = generateSvg('ETag Cached Asset');
  // Generate md5 hash as an entity tag
  const etag = `"${crypto.createHash('md5').update(content).digest('hex')}"`;

  res.setHeader('Content-Type', 'image/svg+xml');
//   res.setHeader('Cache-Control', 'no-cache'); // Tells browser to revalidate every time
  res.setHeader('ETag', etag);

  // Check conditional request from browser
  if (req.headers['if-none-match'] === etag) {
    return res.status(304).end(); // 304 Not Modified
  }

  res.status(200).send(content);
});

// -------------------------------------------------------------
// 4. Last-Modified / If-Modified-Since (Timestamp Revalidation)
// -------------------------------------------------------------
app.get('/asset/last-modified.css', (req, res) => {
  res.setHeader('Content-Type', 'text/css');
//   res.setHeader('Cache-Control', 'no-cache'); // Must revalidate
  res.setHeader('Last-Modified', fixedLastModified);

  const clientModifiedSince = req.headers['if-modified-since'];
  if (clientModifiedSince && new Date(clientModifiedSince) >= new Date(fixedLastModified)) {
    return res.status(304).end(); // 304 Not Modified
  }

  res.status(200).send(sampleCss);
});

// -------------------------------------------------------------
// 5. Cache-Control: no-store (Completely disable caching)
// -------------------------------------------------------------
app.get('/asset/no-store.svg', (req, res) => {
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'no-store'); // Must never be cached
  res.send(generateSvg(`No-Store: ${Date.now()}`));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});