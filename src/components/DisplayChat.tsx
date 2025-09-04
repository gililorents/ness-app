import React, { useState, useEffect, KeyboardEvent } from "react";
import { EventSourcePolyfill } from 'event-source-polyfill';
import CryptoJS from "crypto-js";
import { message } from "../services/chat";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  time: string;
}
export default function ChatApp() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const eventSource = new EventSourcePolyfill("https://localhost:5000/stream", {
      headers: { Authorization: "Bearer " + token },
    });

    eventSource.onmessage = async (e) => {
      try {
        const { encryptedMessage, iv, encryptedAesKey } = JSON.parse(e.data);

        if (!encryptedMessage || !iv || !encryptedAesKey) return;

        // שחזור מפתח AES
        const rawKey = Uint8Array.from(atob(encryptedAesKey), c => c.charCodeAt(0));
        const aesKey = await window.crypto.subtle.importKey(
          "raw",
          rawKey,
          { name: "AES-GCM" },
          true,
          ["decrypt"]
        );

        // שחזור IV
        const ivBytes = Uint8Array.from(atob(iv), c => c.charCodeAt(0));

        // פענוח הודעה
        const encryptedArray = Uint8Array.from(atob(encryptedMessage), c => c.charCodeAt(0));
        const decryptedBuffer = await window.crypto.subtle.decrypt(
          { name: "AES-GCM", iv: ivBytes },
          aesKey,
          encryptedArray
        );

        const decoder = new TextDecoder();
        const decryptedText = decoder.decode(decryptedBuffer);

        setMessages(prev => [...prev, {
          id: Date.now(),
          text: decryptedText,
          sender: "bot",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }]);
      } catch (err) {
        console.error("Failed to decrypt message:", err);
      }
    };

    eventSource.onerror = () => {
      console.error("SSE connection lost.");
      eventSource.close();
    };

    return () => eventSource.close();
  }, []);


  const handleSend = async () => {
    if (!input.trim()) return;

    // --- יצירת מפתח סימטרי חדש ---
    const aesKey = await window.crypto.subtle.generateKey(
      { name: "AES-GCM", length: 256 },
      true,
      ["encrypt", "decrypt"]
    );

    // --- הצפנת ההודעה ---
    const encoder = new TextEncoder();
    const data = encoder.encode(input);

    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const encryptedBuffer = await window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      aesKey,
      data
    );

    // המרת ההודעה ל־Base64
    const encryptedArray = new Uint8Array(encryptedBuffer);
    const encryptedText = btoa(String.fromCharCode(...encryptedArray));

    // --- ייצוא המפתח (בשלב הבא נצפין אותו עבור משתמשים) ---
    const rawKey = await window.crypto.subtle.exportKey("raw", aesKey);
    const exportedKey = btoa(String.fromCharCode(...new Uint8Array(rawKey)));

    // נבנה את האובייקט שנשלח לשרת
    const payload = {
      iv: btoa(String.fromCharCode(...iv)), // נשמור גם את ה-IV
      encryptedMessage: encryptedText,
      encryptedAesKey: exportedKey, // כרגע לא מוצפן, רק בשביל שזה יעבוד
    };

    console.log("payload:", payload);

    // שליחה לשרת
    const response = await message(payload);
    console.log(response);

    // הצגה מיידית בצד לקוח (בצורת טקסט גלוי, כדי שתראי את זה מיידית)
    const newMessage: Message = {
      id: Date.now(),
      text: input,
      sender: "user",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, newMessage]);
    setInput("");
  };


  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", background: "#f0f0f0" }}>
      <div style={{ width: "400px", height: "600px", background: "#fff", borderRadius: "12px", display: "flex", flexDirection: "column", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", overflow: "hidden" }}>
        <div style={{ background: "#9c27b0", color: "#fff", padding: "12px", textAlign: "center", fontWeight: "bold" }}>💬 הצ'אט שלי</div>
        <div style={{ flex: 1, padding: "10px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "8px" }}>
          {messages.map((msg) => (
            <div
              key={msg.id}
              style={{
                alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
                background: msg.sender === "user" ? "#9c27b0" : "#e0e0e0",
                color: msg.sender === "user" ? "#fff" : "#000",
                padding: "8px 12px",
                borderRadius: "12px",
                maxWidth: "70%",
              }}
            >
              <div>{msg.text}</div>
              <div style={{ fontSize: "0.7em", marginTop: "4px", opacity: 0.7 }}>{msg.time}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", padding: "10px", borderTop: "1px solid #ddd" }}>
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyPress} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "1px solid #ccc", outline: "none" }} />
        </div>
      </div>
    </div>
  );
}

