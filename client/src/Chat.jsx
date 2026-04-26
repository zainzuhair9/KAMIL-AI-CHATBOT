import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

export default function Chat() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [mode, setMode] = useState("stoic");

  useEffect(() => {
    socket.on("receiveMessage", (msg) => {
      setChat(prev => [...prev, msg]);
    });
  }, []);

  const send = () => {
    socket.emit("sendMessage", { text: message, mode });
    setMessage("");
  };

  return (
    <div>
      <h2>Kamil AI</h2>

      <select onChange={(e)=>setMode(e.target.value)}>
        <option value="stoic">Stoic</option>
        <option value="islamic">Islamic</option>
        <option value="existential">Existential</option>
        <option value="debate">Debate</option>
      </select>

      {chat.map((c,i)=>(
        <p key={i}><b>{c.user}:</b> {c.text}</p>
      ))}

      <input value={message} onChange={e=>setMessage(e.target.value)} />
      <button onClick={send}>Send</button>
    </div>
  );
}
