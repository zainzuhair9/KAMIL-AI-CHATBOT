const express = require("express");
const http = require("http");
const cors = require("cors");
require("dotenv").config();
const { Server } = require("socket.io");
const { generateResponse, cleanMode } = require("./services/aiService");
const { proposeImprovements } = require("./services/selfImprove");
const app = express();
const origins = (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map(s=>s.trim());
app.use(cors({ origin: origins })); app.use(express.json({ limit: "32kb" }));
app.get("/health", (_req,res)=>res.json({ ok:true, service:"kamil-ai", aiConfigured: Boolean(process.env.AI_API_KEY) }));
app.post("/api/chat", async (req,res)=>{
  const { text, mode, history } = req.body || {};
  if (!text || typeof text !== "string") return res.status(400).json({ error:"text is required" });
  res.json({ user:"Kamil", mode: cleanMode(mode), text: await generateResponse(text, mode, Array.isArray(history)?history:[]) });
});
app.post("/api/self-improve/propose", (req,res)=>res.json(proposeImprovements(req.body?.feedback)));
const server = http.createServer(app);
const io = new Server(server, { cors:{ origin: origins } });
io.on("connection", socket=>{
  socket.on("sendMessage", async ({ text, mode, history }={})=>{
    if (!text) return;
    socket.emit("typing", true);
    const reply = await generateResponse(text, mode, Array.isArray(history)?history:[]);
    socket.emit("typing", false);
    socket.emit("receiveMessage", { user:"Kamil", mode: cleanMode(mode), text: reply });
  });
});
const PORT = process.env.PORT || 5000;
if (require.main === module) server.listen(PORT, ()=>console.log(`Kamil server on http://localhost:${PORT}`));
module.exports = { app, server };
