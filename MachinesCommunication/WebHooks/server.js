const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.json());

const receivedEvents = [];

// Webhook endpoint
app.post("/webhook", (req, res) => {
  const { event, payload } = req.body;

  if (!event) {
    return res.status(400).json({ error: "Missing 'event' field" });
  }

  const record = {
    id: receivedEvents.length + 1,
    event,
    payload: payload || {},
    receivedAt: new Date().toISOString(),
  };

  receivedEvents.push(record);
  console.log("Webhook stored:", record);

  return res.status(200).json({ status: "ok", id: record.id });
});

// Simple browser-friendly view of received webhooks
app.get("/events", (_req, res) => {
  res.json({ count: receivedEvents.length, events: receivedEvents });
});

app.listen(PORT, () => {
  console.log(`Listening on http://localhost:${PORT}`);
});