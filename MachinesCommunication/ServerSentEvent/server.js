const express = require('express');
const http = require('http');
const path = require('path');
// const { WebSocketServer, WebSocket } = require('ws');

const app = express();
const server = http.createServer(app);
// const wss = new WebSocketServer({ server });

const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));

// SSE Endpoint
app.get('/events', (req, res) => {
  // Required headers for Server-Sent Events
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders(); // Send headers immediately to establish the stream

  let count = 0;

  // Helper to format and push an SSE frame
  const sendEvent = (data, eventName = null) => {
    if (eventName) {
      res.write(`event: ${eventName}\n`);
    }
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  // Send initial connection confirmation
  sendEvent({ message: 'Connected to SSE stream', count });

  // Push a new update every 2 seconds
  const intervalId = setInterval(() => {
    count++;
    sendEvent({
      count,
      serverTime: new Date().toLocaleTimeString(),
      randomValue: Math.floor(Math.random() * 100),
    });
  }, 2000);

  // Clean up timer when client disconnects
  req.on('close', () => {
    clearInterval(intervalId);
    res.end();
  });
});

app.listen(PORT, () => {
  console.log(`SSE server running at http://localhost:${PORT}`);
});