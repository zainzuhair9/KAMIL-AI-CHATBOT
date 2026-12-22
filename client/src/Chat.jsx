import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
const MODES=[["stoic","Stoic"],["islamic","Islamic"],["existential","Existential"],["debate","Debate"],["poetry","Poetry"],["default","Blend"]];
const socket=io(import.meta.env.VITE_SERVER_URL||"http://localhost:5000");
export default function Chat(){
 const [message,setMessage]=useState(""); const [chat,setChat]=useState([{user:"Kamil",text:"Assalamu alaikum. I am Kamil. Ask me about purpose, suffering, freedom, or a decision you face."}]);
 const [mode,setMode]=useState("stoic"); const [typing,setTyping]=useState(false); const endRef=useRef(null);
 useEffect(()=>{ const onMsg=m=>setChat(p=>[...p,m]); socket.on("receiveMessage",onMsg); socket.on("typing",setTyping); return ()=>{socket.off("receiveMessage",onMsg);socket.off("typing",setTyping);} },[]);
 useEffect(()=>{endRef.current?.scrollIntoView({behavior:"smooth"})},[chat,typing]);
 const send=()=>{ const text=message.trim(); if(!text)return; const history=chat.slice(-8); setChat(p=>[...p,{user:"You",text}]); socket.emit("sendMessage",{text,mode,history}); setMessage(""); };
 return <div className="wrap"><h1>Kamil AI</h1><div className="sub">Philosophy modes · Stoic · Islamic · Existential · Debate · Poetry</div>
 <div className="modes">{MODES.map(([v,l])=><button key={v} className={mode===v?"active":""} onClick={()=>setMode(v)}>{l}</button>)}</div>
 {chat.map((c,i)=><div key={i} className={"msg "+(c.user==="You"?"me":"kamil")}><b>{c.user}:</b> {c.text}</div>)}
 {typing&&<div className="typing">Kamil is thinking…</div>}<div ref={endRef}/>
 <div className="bar"><input value={message} placeholder="Ask Kamil…" onChange={e=>setMessage(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()}/><button className="send" onClick={send}>Send</button></div></div>;
}
