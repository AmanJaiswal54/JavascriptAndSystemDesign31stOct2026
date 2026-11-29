const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

let pollCounter = 0;
let currentStatus = 'Initializing...';

setInterval(() => {
  pollCounter++;
  currentStatus = 'Fetched'
}, 2000);

app.use(express.static(path.join(__dirname, 'public')));

// Short-polling JSON endpoint
app.get('/poll', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    eventCount: pollCounter,
    status: currentStatus,
    serverTime: new Date().toISOString(),
  });
});

app.post('/reset', (req, res) => {
  pollCounter = 0;
  currentStatus = 'Reset by user';
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});