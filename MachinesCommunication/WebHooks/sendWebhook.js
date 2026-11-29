async function sendTestWebhook() {
  const response = await fetch("http://localhost:3000/webhook", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      event: "user.signup",
      payload: { email: "alex@example.com", plan: "starter" },
    }),
  });

  const data = await response.json();
  console.log("Server response:", data);
}

sendTestWebhook();