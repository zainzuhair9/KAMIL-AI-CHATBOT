const { basePrompt, modes, fallbacks } = require("./philosophyPrompts");
function cleanMode(mode){ return modes[mode] ? mode : "default"; }
async function generateResponse(message, mode = "default", history = []) {
  const m = cleanMode(mode);
  const text = String(message || "").trim().slice(0, 2000);
  if (!text) return "Ask me something real, and we will think it through together.";
  const apiKey = process.env.AI_API_KEY;
  const baseUrl = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  if (!apiKey) return `${fallbacks[m]}\n\n(Offline reflection mode — set AI_API_KEY in server/.env for full AI replies.)`;
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, temperature: 0.8, max_tokens: 450,
        messages: [{ role: "system", content: `${basePrompt}\n${modes[m]}` },
          ...history.slice(-8).map(h => ({ role: h.user === "Kamil" ? "assistant" : "user", content: String(h.text).slice(0,1000) })),
          { role: "user", content: text }] })
    });
    if (!res.ok) throw new Error(`AI API ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || fallbacks[m];
  } catch (e) { console.error("AI error:", e.message); return fallbacks[m]; }
}
module.exports = { generateResponse, cleanMode };
