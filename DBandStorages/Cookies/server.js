const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// 1. Endpoint to set cookies with different flag configurations
app.get('/set-cookies', (req, res) => {
  // Accessible to document.cookie (standard cookie)
  res.cookie('client_accessible', 'hello_from_client_js', {
    httpOnly: false,
    secure: false,
    sameSite: 'lax',
    maxAge: 3600000, // 1 hour
  });

  // Hidden from document.cookie (prevents XSS cookie theft)
  res.cookie('http_only_cookie', 'secret_jwt_token', {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 3600000,
  });

  // Sent only over HTTPS connections (or localhost)
  res.cookie('secure_cookie', 'only_over_https', {
    httpOnly: false,
    secure: true,
    sameSite: 'lax',
    maxAge: 3600000,
  });

  // Strict SameSite: Blocked on all cross-site requests (even top-level links)
  res.cookie('strict_cookie', 'strict_site_only', {
    httpOnly: false,
    secure: false,
    sameSite: 'strict',
    maxAge: 3600000,
  });

  // None SameSite: Sent on third-party contexts (Requires secure: true)
  res.cookie('none_cookie', 'cross_site_allowed', {
    httpOnly: false,
    secure: true, // Browsers reject SameSite=None if secure is false
    sameSite: 'none',
    maxAge: 3600000,
  });

  res.json({ message: 'Cookies set successfully!' });
});

// 2. Endpoint to check which cookies the browser sent back
app.get('/read-cookies', (req, res) => {
  res.json({
    receivedByServer: req.cookies,
  });
});

// 3. Clear all set cookies
app.get('/clear-cookies', (req, res) => {
  const cookies = [
    'client_accessible',
    'http_only_cookie',
    'secure_cookie',
    'strict_cookie',
    'none_cookie',
  ];
  cookies.forEach((c) => res.clearCookie(c));
res.setHeader('clear-site-data', '"cookies"');
  res.json({ message: 'Cookies cleared' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
