const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.send("Nova AI Server is running!");
});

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

    if (!["openai", "groq", "openrouter"].includes(provider)) {
      return res.status(400).json({ error: "Geçersiz sağlayıcı." });
    }

    const response = await fetch(providers[provider], {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({ model, messages })
    });

    if (!response.ok) {
      return res.status(400).json({
        error: "API isteği başarısız. Anahtarını ve modelini kontrol et."
      });
    }

    const data = await response.json();

    res.json({
      reply: data.choices?.[0]?.message?.content || "Yanıt alınamadı."
    });

  } catch (error) {
    res.status(500).json({ error: "Sunucu hatası." });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Nova AI running on port ${PORT}`);
});
