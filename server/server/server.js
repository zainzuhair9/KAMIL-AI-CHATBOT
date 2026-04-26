const express = require("express");
const http = require("http");
const cors = require("cors");
const dotenv = require("dotenv");
const { Server } = require("socket.io");

dotenv.config();

const { generateResponse } = require("./services/aiService");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

io.on("connection", (socket) => {
  socket.on("sendMessage", async ({ text, mode }) => {
    const aiReply = await generateResponse(text, mode);

    socket.emit("receiveMessage", { user: "You", text });
    socket.emit("receiveMessage", { user: "Kamil", text: aiReply });
  });
});

server.listen(5000, () => console.log("Server running"));
