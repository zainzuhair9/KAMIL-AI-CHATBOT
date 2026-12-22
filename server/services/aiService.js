const { basePrompt, modes, fallbacks } = require("./philosophyPrompts");
function cleanMode(mode){ return modes[mode] ? mode : "default"; }
async function generateResponse(message, mode = "default", history = []) {
  const m = cleanMode(mode);
  const text = String(message || "").trim().slice(0, 2000);
  if (!text) return "Ask me something real, and we will think it through together.";
  const providers = [
    { name:"primary", key:process.env.AI_API_KEY, base:process.env.AI_BASE_URL||"https://api.openai.com/v1", model:process.env.AI_MODEL||"gpt-4o-mini" },
    { name:"groq", key:process.env.GROQ_API_KEY, base:"https://api.groq.com/openai/v1", model:process.env.GROQ_MODEL||"llama-3.3-70b-versatile" },
    { name:"gemini", key:process.env.GEMINI_API_KEY, base:"https://generativelanguage.googleapis.com/v1beta/openai", model:process.env.GEMINI_MODEL||"gemini-2.0-flash" },
    { name:"openrouter", key:process.env.OPENROUTER_API_KEY, base:"https://openrouter.ai/api/v1", model:process.env.OPENROUTER_MODEL||"meta-llama/llama-3.3-70b-instruct:free" },
  ].filter(p=>p.key);
  if (!providers.length) return `${fallbacks[m]}\n\n(Offline reflection mode — set AI_API_KEY, GROQ_API_KEY, GEMINI_API_KEY or OPENROUTER_API_KEY in server/.env for full AI replies.)`;
  if (process.env.AI_ENSEMBLE === "1" && providers.length > 1) {
    const answers = await Promise.all(providers.map(async provider => {
      try {
        const res = await fetch(`${provider.base.replace(/\/$/,"")}/chat/completions`, { method:"POST",
          headers:{ "Content-Type":"application/json", Authorization:`Bearer ${provider.key}` },
          body: JSON.stringify({ model:provider.model, temperature:0.8, max_tokens:350,
            messages:[{role:"system",content:`${basePrompt}\n${modes[m]}`},{role:"user",content:text}] }) });
        if (!res.ok) return null;
        const d = await res.json(); return d.choices?.[0]?.message?.content?.trim() || null;
      } catch { return null; }
    }));
    const good = answers.filter(Boolean);
    if (good.length > 1) {
      // Synthesise: ask first provider to merge the best of all, else return longest
      try {
        const provider = providers[0];
        const res = await fetch(`${provider.base.replace(/\/$/,"")}/chat/completions`, { method:"POST",
          headers:{ "Content-Type":"application/json", Authorization:`Bearer ${provider.key}` },
          body: JSON.stringify({ model:provider.model, temperature:0.6, max_tokens:450,
            messages:[{role:"system",content:`${basePrompt}\n${modes[m]}\nSynthesise the strongest insights from these draft answers into one better reply. Do not mention drafts or AIs.`},
              {role:"user",content:`Question: ${text}\n\nDrafts:\n${good.map((g,i)=>`[${i+1}] ${g}`).join("\n\n")}`}] }) });
        if (res.ok) { const d=await res.json(); const out=d.choices?.[0]?.message?.content?.trim(); if(out) return out; }
      } catch {}
      return good.sort((a,b)=>b.length-a.length)[0];
    }
    if (good.length === 1) return good[0];
  }
  for (const provider of providers) {
   try {
    const res = await fetch(`${provider.base.replace(/\/$/,"")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${provider.key}` },
      body: JSON.stringify({ model: provider.model, temperature: 0.8, max_tokens: 450,
        messages: [{ role: "system", content: `${basePrompt}\n${modes[m]}` },
          ...history.slice(-8).map(h => ({ role: h.user === "Kamil" ? "assistant" : "user", content: String(h.text).slice(0,1000) })),
          { role: "user", content: text }] })
    });
    if (!res.ok) throw new Error(`${provider.name} API ${res.status}`);
    const data = await res.json();
    const out = data.choices?.[0]?.message?.content?.trim();
    if (out) return out;
   } catch (e) { console.error("AI provider failed, trying next:", e.message); }
  }
  return fallbacks[m];
}
module.exports = { generateResponse, cleanMode };
