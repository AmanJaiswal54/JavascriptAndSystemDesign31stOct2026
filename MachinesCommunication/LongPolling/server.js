const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let latestVersion = 0;
let latestMessage = 'Initial state';
let waitingClients = [];

// Broadcast new data to all open long-polling connections
function notifyClients(message) {
  latestVersion++;
  latestMessage = message;

  const payload = {
    version: latestVersion,
    message: latestMessage,
    timestamp: new Date().toISOString(),
  };

  while (waitingClients.length > 0) {
    const client = waitingClients.pop();
    clearTimeout(client.timeoutId);
    client.res.json(payload);
  }
}

// Simulate an automatic background event every 8 seconds
setInterval(() => {
  notifyClients(`Automatic server event #${latestVersion + 1}`);
}, 8000);

// Long-polling endpoint
app.get('/long-poll', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const clientVersion = parseInt(req.query.version || '0', 10);

  // If server already has newer data than the client, respond immediately
  if (latestVersion > clientVersion) {
    return res.json({
      version: latestVersion,
      message: latestMessage,
      timestamp: new Date().toISOString(),
    });
  }

  // Otherwise, hold the connection open for up to 15 seconds
  const timeoutId = setTimeout(() => {
    waitingClients = waitingClients.filter((c) => c.res !== res);
    res.status(204).end(); // 204 No Content signals client to reconnect
  }, 15000);

  const clientEntry = { res, timeoutId };
  waitingClients.push(clientEntry);

  // Clean up if the browser closes the tab or cancels the request
  req.on('close', () => {
    clearTimeout(timeoutId);
    waitingClients = waitingClients.filter((c) => c !== clientEntry);
  });
});

// Endpoint to manually push an immediate update
app.post('/trigger', (req, res) => {
  const customMsg = req.body.message || `Manual event #${latestVersion + 1}`;
  notifyClients(customMsg);
  res.json({ ok: true, version: latestVersion });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});