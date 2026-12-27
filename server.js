const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.BOT_TOKEN;
const CHAT_ID = process.env.CHAT_ID || "5031469075";

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/answer", async (req, res) => {
  try {
    if (!BOT_TOKEN) return res.status(503).json({ ok: false, error: "Сервер ҳали созланмаган." });

    const { answer, date, place, time, note } = req.body || {};
    const safe = (v) => String(v || "Не выбрано").slice(0, 500);
    const message =
      "💌 Новые ответы от Мадины!\n\n" +
      "❤️ Ответ: " + safe(answer) + "\n" +
      "📅 День: " + safe(date) + "\n" +
      "📍 Место: " + safe(place) + "\n" +
      "🕒 Время: " + safe(time) + "\n" +
      "💬 Сообщение: " + safe(note);

    const tg = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: CHAT_ID, text: message })
    });
    const data = await tg.json();
    if (!data.ok) {
      console.error("Telegram error:", data);
      return res.status(502).json({ ok: false, error: "Telegram хабар юборолмади. Ботда /start босилганини текширинг." });
    }
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, error: "Сервер хатолиги." });
  }
});

app.get("/health", (_req, res) => res.send("OK"));
app.listen(PORT, () => console.log(`Invitation app running on port ${PORT}`));
