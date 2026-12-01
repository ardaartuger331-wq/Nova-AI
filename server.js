const express = require("express");
const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));

const providers = {
  openai: "https://api.openai.com/v1/chat/completions",
  groq: "https://api.groq.com/openai/v1/chat/completions",
  openrouter: "https://openrouter.ai/api/v1/chat/completions"
};

app.post("/api/chat", async (req, res) => {
  try {
    const { provider, apiKey, model, messages } = req.body;

    if (!apiKey || !model || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Eksik bilgi." });
    }

    if (!providers[provider]) {
      return res.status(400).json({ error: "Geçersiz API." });
    }

    const response = await fetch(providers[provider], {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({ model, messages })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "API hatası."
      });
    }

    res.json({
      reply: data.choices?.[0]?.message?.content || "Yanıt alınamadı."
    });

  } catch (error) {
    res.status(500).json({ error: "Sunucu hatası." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Nova AI hazır!"));
